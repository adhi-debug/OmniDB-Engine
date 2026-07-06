# app/main.py

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.connection import (
    router as connection_router,
)
from app.api.routes.erd import (
    router as erd_router,
)
from app.api.routes.history import (
    router as history_router,
)
from app.api.routes.query import (
    router as query_router,
)
from app.api.routes.schema import (
    router as schema_router,
)
from app.api.routes.settings import (
    router as settings_router,
)
from app.api.routes.snippets import (
    router as snippets_router,
)
from app.api.routes.workspace import (
    router as workspace_router,
)

from app.config.settings import settings

from app.database.sqlite import (
    initialize_database,
)

from app.utils.logger import logger

from app.websocket.handlers import (
    router as websocket_router,
)

from app.core.connection_manager import (
    connection_manager,
)

APP_VERSION = "1.0.0"


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info(
        "========================================"
    )
    logger.info(
        "Starting OmniDB Engine Backend"
    )
    logger.info(
        f"Environment: {settings.ENVIRONMENT}"
    )
    logger.info(
        f"Debug Mode: {settings.DEBUG}"
    )
    logger.info(
        "========================================"
    )

    try:
        initialize_database()

        logger.info(
            "Internal SQLite initialized"
        )

    except Exception as exc:
        logger.error(
            f"Database startup failed | {str(exc)}"
        )
        raise

    yield

    logger.info(
        "Closing active connections..."
    )

    try:
        await connection_manager.clear()

    except Exception as exc:
        logger.error(
            f"Shutdown cleanup failed | {str(exc)}"
        )

    logger.info(
        "OmniDB backend shutdown complete"
    )


app = FastAPI(
    title="OmniDB Engine",
    version=APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ---------------------------------------------------
# CORS
# ---------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------
# GLOBAL EXCEPTION HANDLER
# ---------------------------------------------------


@app.exception_handler(Exception)
async def global_exception_handler(
    request,
    exc,
):
    logger.error(
        f"Unhandled exception | {str(exc)}"
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": str(exc),
        },
    )


# ---------------------------------------------------
# ROOT
# ---------------------------------------------------


@app.get("/")
async def root():
    return {
        "success": True,
        "engine": "OmniDB Engine",
        "version": APP_VERSION,
        "environment": settings.ENVIRONMENT,
        "status": "running",
    }


# ---------------------------------------------------
# HEALTH CHECK
# ---------------------------------------------------


@app.get("/health")
async def health():
    return {
        "success": True,
        "status": "healthy",
    }


# ---------------------------------------------------
# API ROUTES
# ---------------------------------------------------

app.include_router(
    connection_router,
    prefix="/api/connection",
    tags=["Connection"],
)

app.include_router(
    query_router,
    prefix="/api/query",
    tags=["Query"],
)

app.include_router(
    schema_router,
    prefix="/api/schema",
    tags=["Schema"],
)

app.include_router(
    erd_router,
    prefix="/api/erd",
    tags=["ERD"],
)

app.include_router(
    history_router,
    prefix="/api/history",
    tags=["History"],
)

app.include_router(
    snippets_router,
    prefix="/api/snippets",
    tags=["Snippets"],
)

app.include_router(
    workspace_router,
    prefix="/api/workspace",
    tags=["Workspace"],
)

app.include_router(
    settings_router,
    prefix="/api/settings",
    tags=["Settings"],
)

# ---------------------------------------------------
# WEBSOCKET ROUTES
# ---------------------------------------------------

app.include_router(
    websocket_router
)

# ---------------------------------------------------
# STARTUP LOG
# ---------------------------------------------------

logger.info(
    f"OmniDB Engine v{APP_VERSION} loaded"
)