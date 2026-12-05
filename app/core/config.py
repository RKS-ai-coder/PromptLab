import json
from typing import Annotated

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

INSECURE_JWT_SECRET = "change_this_to_a_long_random_secret_key"
INSECURE_GEMINI_KEYS = {
    "your-gemini-api-key",
    "your-actual-gemini-api-key",
    "your_gemini_api_key",
    "your_actual_gemini_api_key",
    "replace-with-your-gemini-api-key",
    "changeme",
    "change-me",
    "placeholder",
    "ci-dummy-key",
}
SUPPORTED_LLM_PROVIDERS = {"gemini", "mock"}


def is_valid_gemini_key(key: str | None) -> bool:
    """Validate that a Gemini API key is present, well-formed, and not a placeholder."""
    if not key or not str(key).strip():
        return False
    stripped = str(key).strip()
    lowered = stripped.lower()
    if any(ch.isspace() for ch in stripped):
        return False
    if (
        lowered in INSECURE_GEMINI_KEYS
        or lowered.startswith(("your-", "your_"))
        or (stripped.startswith("<") and stripped.endswith(">"))
    ):
        return False
    if len(stripped) < 20:
        return False
    return True


class Settings(BaseSettings):
    APP_NAME: str = "PromptLab API"
    APP_VERSION: str = "0.1.0"

    DATABASE_URL: str
    TEST_DATABASE_URL: str | None = None

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    LLM_PROVIDER: str = "gemini"
    LLM_MODEL: str = "gemini-3.5-flash-lite"
    LLM_API_KEY: str = ""

    CORS_ORIGINS: Annotated[list[str], NoDecode] = (
        "http://localhost:5173,http://localhost"
    )

    DEBUG: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        hide_input_in_errors=True,
    )

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_database_url(cls, value: str) -> str:
        """Ensure DATABASE_URL is non-empty and uses the Psycopg 3 dialect."""
        cleaned = (value or "").strip()
        if not cleaned:
            raise ValueError("DATABASE_URL must not be empty.")
        if not cleaned.startswith("postgresql+psycopg://"):
            raise ValueError(
                "DATABASE_URL must use the 'postgresql+psycopg://' SQLAlchemy dialect."
            )
        return cleaned

    @field_validator("JWT_ALGORITHM")
    @classmethod
    def validate_jwt_algorithm(cls, value: str) -> str:
        """Ensure JWT_ALGORITHM is non-empty."""
        cleaned = (value or "").strip()
        if not cleaned:
            raise ValueError("JWT_ALGORITHM must not be empty.")
        return cleaned

    @field_validator("ACCESS_TOKEN_EXPIRE_MINUTES")
    @classmethod
    def validate_access_token_expire_minutes(cls, value: int) -> int:
        """Ensure ACCESS_TOKEN_EXPIRE_MINUTES is positive."""
        if value <= 0:
            raise ValueError("ACCESS_TOKEN_EXPIRE_MINUTES must be greater than 0.")
        return value

    @field_validator("LLM_PROVIDER")
    @classmethod
    def validate_llm_provider(cls, value: str) -> str:
        """Normalize and validate the configured LLM provider."""
        normalized = (value or "").strip().lower()
        if normalized not in SUPPORTED_LLM_PROVIDERS:
            raise ValueError(
                "LLM_PROVIDER must be 'gemini' or 'mock'."
            )
        return normalized

    @field_validator("LLM_API_KEY")
    @classmethod
    def normalize_llm_api_key(cls, value: str) -> str:
        """Trim accidental surrounding whitespace from LLM_API_KEY."""
        return (value or "").strip()

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        """Parse comma-separated CORS_ORIGINS into a list of normalized origin URLs."""
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("["):
                parsed = json.loads(stripped)
                origins = [str(item).strip().rstrip("/") for item in parsed if str(item).strip()]
            else:
                origins = [
                    origin.strip().rstrip("/")
                    for origin in stripped.split(",")
                    if origin.strip()
                ]
        else:
            origins = [str(item).strip().rstrip("/") for item in value if str(item).strip()]

        if not origins:
            raise ValueError("CORS_ORIGINS must contain at least one origin.")
        return origins

    @model_validator(mode="after")
    def validate_jwt_secret_for_production(self) -> "Settings":
        """Reject short or placeholder JWT secrets when DEBUG is False."""
        if not self.DEBUG:
            secret = (self.JWT_SECRET_KEY or "").strip()
            if len(secret) < 32 or secret == INSECURE_JWT_SECRET:
                raise ValueError(
                    "JWT_SECRET_KEY must be at least 32 characters and must not use "
                    "the default placeholder when DEBUG is False."
                )
        return self

    @model_validator(mode="after")
    def validate_llm_settings_for_production(self) -> "Settings":
        """Require valid Gemini settings when DEBUG is False and LLM_PROVIDER=gemini."""
        if not self.DEBUG and self.LLM_PROVIDER == "gemini":
            if not (self.LLM_MODEL or "").strip():
                raise ValueError(
                    "LLM_MODEL must be set when DEBUG is False and LLM_PROVIDER=gemini."
                )
            if not is_valid_gemini_key(self.LLM_API_KEY):
                raise ValueError(
                    "LLM_API_KEY must be set to a valid non-placeholder API key "
                    "when DEBUG is False and LLM_PROVIDER=gemini."
                )
        return self


settings = Settings()
