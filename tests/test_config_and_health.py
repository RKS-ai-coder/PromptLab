from unittest.mock import MagicMock

import pytest
from pydantic import ValidationError
from starlette.testclient import TestClient

from app.core.config import INSECURE_JWT_SECRET, Settings, settings
from app.core.database import get_db
from app.main import app, create_app

BASE_SETTINGS_KWARGS = {
    "_env_file": None,
    "DATABASE_URL": "postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
    "LLM_PROVIDER": "mock",
    "LLM_MODEL": "gemini-2.5-flash",
    "LLM_API_KEY": "",
}


def test_cors_origins_default_and_parsing():
    default_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY="x" * 32,
        DEBUG=False,
    )
    assert default_settings.CORS_ORIGINS == [
        "http://localhost:5173",
        "http://localhost",
    ]

    custom_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY="x" * 32,
        CORS_ORIGINS="https://app.example.com, https://admin.example.com ",
        DEBUG=False,
    )
    assert custom_settings.CORS_ORIGINS == [
        "https://app.example.com",
        "https://admin.example.com",
    ]


@pytest.mark.parametrize(
    "bad_secret",
    [
        "short-secret",
        "a" * 31,
        INSECURE_JWT_SECRET,
    ],
)
def test_jwt_secret_rejected_when_debug_false(bad_secret):
    with pytest.raises(ValidationError, match="JWT_SECRET_KEY"):
        Settings(
            **BASE_SETTINGS_KWARGS,
            JWT_SECRET_KEY=bad_secret,
            DEBUG=False,
        )


def test_jwt_secret_allowed_when_valid_or_debug_true():
    prod_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY="ci-test-secret-key-not-for-production",
        DEBUG=False,
    )
    assert len(prod_settings.JWT_SECRET_KEY) >= 32

    dev_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY=INSECURE_JWT_SECRET,
        DEBUG=True,
    )
    assert dev_settings.DEBUG is True


def test_docs_disabled_when_debug_false():
    prod_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY="a" * 32,
        DEBUG=False,
    )
    prod_app = create_app(prod_settings)
    assert prod_app.docs_url is None
    assert prod_app.redoc_url is None
    assert prod_app.openapi_url is None

    with TestClient(prod_app) as prod_client:
        assert prod_client.get("/docs").status_code == 404
        assert prod_client.get("/redoc").status_code == 404
        assert prod_client.get("/openapi.json").status_code == 404


def test_health_check_ok_and_unauthenticated(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_health_check_returns_503_when_db_fails():
    failing_session = MagicMock()
    failing_session.execute.side_effect = RuntimeError("DB connection refused")

    def override_failing_db():
        yield failing_session

    app.dependency_overrides[get_db] = override_failing_db
    try:
        with TestClient(app) as test_client:
            response = test_client.get("/health")
        assert response.status_code == 503
        assert "database" in response.json()["detail"].lower()
    finally:
        app.dependency_overrides.clear()


@pytest.mark.parametrize(
    "bad_db_url",
    [
        "",
        "   ",
        "postgresql://postgres:secret@localhost:5432/promptlab",
        "postgresql+psycopg2://postgres:secret@localhost:5432/promptlab",
    ],
)
def test_database_url_requires_psycopg3_dialect(bad_db_url):
    kwargs = {**BASE_SETTINGS_KWARGS, "DATABASE_URL": bad_db_url}
    with pytest.raises(ValidationError, match="DATABASE_URL"):
        Settings(**kwargs, JWT_SECRET_KEY="x" * 32, DEBUG=False)


def test_cors_origins_strips_trailing_slash_and_rejects_empty():
    custom_settings = Settings(
        **BASE_SETTINGS_KWARGS,
        JWT_SECRET_KEY="x" * 32,
        CORS_ORIGINS="https://app.example.com/, https://admin.example.com/// ",
        DEBUG=False,
    )
    assert custom_settings.CORS_ORIGINS == [
        "https://app.example.com",
        "https://admin.example.com",
    ]

    with pytest.raises(ValidationError, match="CORS_ORIGINS"):
        Settings(
            **BASE_SETTINGS_KWARGS,
            JWT_SECRET_KEY="x" * 32,
            CORS_ORIGINS=" , ",
            DEBUG=False,
        )


def test_production_gemini_settings_validation():
    with pytest.raises(ValidationError, match="LLM_API_KEY"):
        Settings(
            _env_file=None,
            DATABASE_URL="postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
            JWT_SECRET_KEY="x" * 32,
            LLM_PROVIDER="gemini",
            LLM_MODEL="gemini-3.5-flash-lite",
            LLM_API_KEY="",
            DEBUG=False,
        )

    with pytest.raises(ValidationError, match="LLM_PROVIDER"):
        Settings(
            _env_file=None,
            DATABASE_URL="postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
            JWT_SECRET_KEY="x" * 32,
            LLM_PROVIDER="openai",
            DEBUG=False,
        )

    for valid_key in (
        "AIzaSyValidLookingDummyKey1234567890",
        "AQ.Ab8RN6ValidGoogleAIStudioKey1234567890",
        "  AQ.Ab8RN6TrimmedGoogleAIStudioKey12345678  ",
    ):
        valid_prod = Settings(
            _env_file=None,
            DATABASE_URL="postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
            JWT_SECRET_KEY="x" * 32,
            LLM_PROVIDER="gemini",
            LLM_MODEL="gemini-3.5-flash-lite",
            LLM_API_KEY=valid_key,
            CORS_ORIGINS="https://promptlab.example.com",
            DEBUG=False,
        )
        assert valid_prod.DEBUG is False
        assert valid_prod.LLM_PROVIDER == "gemini"
        assert valid_prod.LLM_API_KEY == valid_key.strip()
        assert valid_prod.JWT_ALGORITHM == "HS256"
        assert valid_prod.ACCESS_TOKEN_EXPIRE_MINUTES == 60


@pytest.mark.parametrize(
    "invalid_key",
    [
        "",
        "   ",
        "your-gemini-api-key",
        "your-actual-gemini-api-key",
        "ci-dummy-key",
        "<your-gemini-api-key>",
        "short",
        "AQ.short",
        "AQ.invalid key with spaces 1234567890",
        "AIzaInvalid\nNewlineKey1234567890",
    ],
)
def test_production_gemini_rejects_missing_placeholder_and_malformed_keys(invalid_key):
    with pytest.raises(ValidationError, match="LLM_API_KEY"):
        Settings(
            _env_file=None,
            DATABASE_URL="postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
            JWT_SECRET_KEY="x" * 32,
            LLM_PROVIDER="gemini",
            LLM_MODEL="gemini-3.5-flash-lite",
            LLM_API_KEY=invalid_key,
            DEBUG=False,
        )


def test_validation_errors_do_not_expose_secret_values():
    secret_db_pw = "UniqueDbSecretValue98765"
    secret_jwt = "UniqueShortJwtSecret123"
    with pytest.raises(ValidationError) as exc_info:
        Settings(
            _env_file=None,
            DATABASE_URL=f"postgresql://postgres:{secret_db_pw}@localhost:5432/promptlab",
            JWT_SECRET_KEY=secret_jwt,
            LLM_PROVIDER="mock",
            DEBUG=False,
        )
    err_text = str(exc_info.value)
    assert secret_db_pw not in err_text
    assert secret_jwt not in err_text


def test_debug_false_supports_health_cors_and_auth(db_session, monkeypatch):
    prod_settings = Settings(
        _env_file=None,
        DATABASE_URL="postgresql+psycopg://postgres:secret@localhost:5432/promptlab",
        JWT_SECRET_KEY="p" * 32,
        LLM_PROVIDER="gemini",
        LLM_MODEL="gemini-2.5-flash",
        LLM_API_KEY="AIzaSyValidLookingDummyKey1234567890",
        CORS_ORIGINS="https://promptlab-ui.example.com",
        DEBUG=False,
    )
    monkeypatch.setattr(settings, "JWT_SECRET_KEY", prod_settings.JWT_SECRET_KEY)
    monkeypatch.setattr(settings, "JWT_ALGORITHM", prod_settings.JWT_ALGORITHM)
    monkeypatch.setattr(settings, "ACCESS_TOKEN_EXPIRE_MINUTES", prod_settings.ACCESS_TOKEN_EXPIRE_MINUTES)

    prod_app = create_app(prod_settings)

    def override_get_db():
        yield db_session

    prod_app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(prod_app) as prod_client:
            health_resp = prod_client.get(
                "/health",
                headers={"Origin": "https://promptlab-ui.example.com"},
            )
            assert health_resp.status_code == 200
            assert (
                health_resp.headers.get("access-control-allow-origin")
                == "https://promptlab-ui.example.com"
            )

            disallowed_resp = prod_client.get(
                "/health",
                headers={"Origin": "https://evil.example.com"},
            )
            assert disallowed_resp.headers.get("access-control-allow-origin") is None

            signup_resp = prod_client.post(
                "/auth/signup",
                json={
                    "username": "prod_user",
                    "email": "prod_user@example.com",
                    "password": "strongpassword123",
                },
            )
            assert signup_resp.status_code == 201

            login_resp = prod_client.post(
                "/auth/login",
                json={
                    "email": "prod_user@example.com",
                    "password": "strongpassword123",
                },
            )
            assert login_resp.status_code == 200
            token = login_resp.json()["access_token"]

            me_resp = prod_client.get(
                "/users/me",
                headers={"Authorization": f"Bearer {token}"},
            )
            assert me_resp.status_code == 200
            assert me_resp.json()["email"] == "prod_user@example.com"
    finally:
        prod_app.dependency_overrides.clear()
