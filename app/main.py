from contextlib import asynccontextmanager
import logging

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import Settings, settings
from app.core.database import get_db
from app.api.routes import ( auth, users, projects, prompts, test_cases, eval_runs, eval_results, eval_rubric )

logger = logging.getLogger(__name__)


def create_app(app_settings: Settings = settings) -> FastAPI:
    """Create and configure the FastAPI application."""

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        """Log startup warnings for non-production LLM or CORS configurations."""
        if (app_settings.LLM_PROVIDER or "").strip().lower() == "mock":
            logger.warning(
                "LLM_PROVIDER=mock is active at startup. "
                "Evaluation outputs and judge scores will be simulated with [MOCK] prefixes."
            )
        if not app_settings.DEBUG and all(
            origin.startswith(("http://localhost", "http://127.0.0.1"))
            for origin in app_settings.CORS_ORIGINS
        ):
            logger.warning(
                "CORS_ORIGINS only contains local origins while DEBUG=False. "
                "Set CORS_ORIGINS to your deployed frontend origin in production."
            )
        yield

    application = FastAPI(
        title=app_settings.APP_NAME,
        version=app_settings.APP_VERSION,
        docs_url="/docs" if app_settings.DEBUG else None,
        redoc_url="/redoc" if app_settings.DEBUG else None,
        openapi_url="/openapi.json" if app_settings.DEBUG else None,
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=app_settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.get("/")
    def root():
        return {
            "status": "ok",
            "message": "PromptLab API is running",
            "version": app_settings.APP_VERSION,
        }

    @application.get("/health")
    def health_check(db: Session = Depends(get_db)):
        try:
            db.execute(text("SELECT 1"))
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Database connectivity check failed",
            ) from exc
        return {"status": "ok"}

    application.include_router(auth.router)
    application.include_router(users.router)
    application.include_router(projects.router)
    application.include_router(prompts.router)
    application.include_router(test_cases.router)
    application.include_router(eval_runs.router)
    application.include_router(eval_results.router)
    application.include_router(eval_rubric.router)

    return application


app = create_app()
