import asyncio
import logging
import re
from collections.abc import Awaitable, Callable
from typing import TypeVar

import httpx
from tenacity import AsyncRetrying, RetryCallState, retry_if_exception, stop_after_attempt, wait_exponential

from app.core.config import SUPPORTED_LLM_PROVIDERS, is_valid_gemini_key, settings
from app.core.exceptions import LLMConfigurationError, LLMProviderError

logger = logging.getLogger(__name__)

T = TypeVar("T")


def resolve_llm_client():
    """Validate LLM settings and return (provider, model, chat_model_or_none)."""
    provider = (settings.LLM_PROVIDER or "").strip().lower()
    if provider not in SUPPORTED_LLM_PROVIDERS:
        raise LLMConfigurationError(
            f"Unsupported LLM_PROVIDER '{settings.LLM_PROVIDER}'. "
            "Expected 'gemini' or 'mock'."
        )

    model = (settings.LLM_MODEL or "").strip()

    if provider == "mock":
        logger.warning(
            "LLM_PROVIDER=mock is active. Returning simulated [MOCK] outputs and judge scores."
        )
        return provider, model, None

    if not model:
        raise LLMConfigurationError("LLM_MODEL must be set when LLM_PROVIDER=gemini.")

    api_key = (settings.LLM_API_KEY or "").strip()
    if not is_valid_gemini_key(api_key):
        raise LLMConfigurationError(
            "LLM_API_KEY is missing or invalid for LLM_PROVIDER=gemini."
        )

    try:
        from langchain_google_genai import ChatGoogleGenerativeAI

        llm = ChatGoogleGenerativeAI(
            model=model,
            temperature=0,
            google_api_key=api_key,
            timeout=60,
            max_retries=1,
        )
    except Exception as exc:
        raise LLMConfigurationError(
            f"Failed to initialize Gemini client for model '{model}': {sanitize_error_message(exc)}"
        ) from exc

    return provider, model, llm


def sanitize_error_message(exc: BaseException | str) -> str:
    """Redact API keys and credentials from provider exception text."""
    msg = str(exc)
    configured_key = (settings.LLM_API_KEY or "").strip()
    if configured_key and len(configured_key) >= 8:
        msg = msg.replace(configured_key, "[REDACTED]")
    msg = re.sub(
        r"([?&](?:key|api_key|google_api_key)=)[^&\s'\"]+",
        r"\1[REDACTED]",
        msg,
        flags=re.IGNORECASE,
    )
    msg = re.sub(r"(?:AIza|AQ\.)[0-9A-Za-z_.-]{10,}", "[REDACTED]", msg)
    msg = re.sub(
        r"((?:x-goog-api-key|authorization)['\"]?\s*[:=]\s*['\"]?)(?:Bearer\s+)?[^'\"\s,}]+",
        r"\1[REDACTED]",
        msg,
        flags=re.IGNORECASE,
    )
    return msg


def is_auth_error(exc: BaseException) -> bool:
    """Return True if an exception represents an authentication or permission failure."""
    if isinstance(exc, LLMConfigurationError):
        return True
    type_name = type(exc).__name__.lower()
    if "authentication" in type_name or "permissiondenied" in type_name:
        return True
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    if code in (401, 403):
        return True
    err_str = str(exc).lower()
    auth_markers = (
        "unauthenticated",
        "401",
        "403",
        "permission_denied",
        "permission denied",
        "api_key_invalid",
        "api key not valid",
        "api_key",
        "credentials",
        "unauthorized",
    )
    return any(marker in err_str for marker in auth_markers)


def is_model_error(exc: BaseException) -> bool:
    """Return True if an exception indicates an unsupported, retired, or missing model."""
    if is_auth_error(exc):
        return False
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    if code == 404:
        return True
    err_str = str(exc).lower()
    model_markers = (
        "not_found",
        "is not found",
        "model not found",
        "unknown model",
        "unsupported model",
        "not supported for generatecontent",
        "is no longer available",
    )
    if any(marker in err_str for marker in model_markers):
        return True
    if code == 400 and "model" in err_str:
        return True
    return False


def is_transient_error(exc: BaseException) -> bool:
    """Return True for rate-limit, 5xx, and timeout errors eligible for retry."""
    if is_auth_error(exc) or is_model_error(exc):
        return False
    if isinstance(
        exc,
        (TimeoutError, asyncio.TimeoutError, httpx.TimeoutException, httpx.TransportError),
    ):
        return True
    type_name = type(exc).__name__.lower()
    if "ratelimit" in type_name or "servererror" in type_name or "timeout" in type_name:
        return True
    code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
    if code in (429, 500, 502, 503, 504):
        return True
    err_str = str(exc).lower()
    transient_markers = (
        "429",
        "rate limit",
        "rate_limit",
        "resource_exhausted",
        "too many requests",
        "500",
        "502",
        "503",
        "504",
        "internal server error",
        "bad gateway",
        "service unavailable",
        "gateway timeout",
        "timeout",
        "timed out",
        "temporarily unavailable",
        "overloaded",
    )
    return any(marker in err_str for marker in transient_markers)


def _log_before_retry(retry_state: RetryCallState) -> None:
    """Log sanitized transient error warning before Tenacity sleeps to retry."""
    exc = retry_state.outcome.exception() if retry_state.outcome else None
    exc_text = sanitize_error_message(exc) if exc is not None else "unknown error"
    logger.warning(
        "Retrying LLM call (attempt %s) after transient error: %s",
        retry_state.attempt_number,
        exc_text,
    )


async def call_with_retry(
    operation: Callable[[], Awaitable[T]],
    context: str,
) -> T:
    """Execute an async LLM call with exponential backoff on transient errors."""
    try:
        async for attempt in AsyncRetrying(
            stop=stop_after_attempt(3),
            wait=wait_exponential(multiplier=1, min=1, max=10),
            retry=retry_if_exception(is_transient_error),
            reraise=True,
            before_sleep=_log_before_retry,
        ):
            with attempt:
                return await operation()
    except LLMProviderError:
        raise
    except Exception as exc:
        safe_msg = sanitize_error_message(exc)
        if is_auth_error(exc):
            raise LLMConfigurationError(
                f"{context} authentication failed: {safe_msg}"
            ) from exc
        if is_model_error(exc):
            raise LLMConfigurationError(
                f"{context} failed because configured LLM_MODEL '{settings.LLM_MODEL}' "
                f"is unsupported or unavailable: {safe_msg}"
            ) from exc
        if is_transient_error(exc):
            raise LLMProviderError(
                f"{context} failed after retries: {safe_msg}"
            ) from exc
        raise LLMProviderError(f"{context} failed: {safe_msg}") from exc
