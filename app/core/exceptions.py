from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError


def raise_conflict_from_integrity_error(
    exc: IntegrityError,
    default_detail: str = "Resource conflict",
) -> None:
    """
    Convert a SQLAlchemy IntegrityError into a 409 Conflict HTTPException.
    Avoids leaking raw database driver or query details.
    """
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail=default_detail,
    )


class LLMProviderError(Exception):
    """Raised when an LLM provider call fails."""


class LLMConfigurationError(LLMProviderError):
    """Raised when the LLM provider is misconfigured or authentication fails."""