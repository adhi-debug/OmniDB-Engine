# app/api/routes/settings.py

from fastapi import APIRouter

from app.config.settings import settings

router = APIRouter()


@router.get("/")
async def get_settings():
    return {
        "app_name": settings.APP_NAME,
        "environment": settings.ENVIRONMENT,
        "debug": settings.DEBUG,
        "max_query_rows": settings.MAX_QUERY_ROWS,
    }