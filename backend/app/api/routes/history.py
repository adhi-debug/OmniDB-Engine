# app/api/routes/history.py

from fastapi import APIRouter

from app.services.history_service import (
    history_service,
)

router = APIRouter()


@router.get("/")
async def get_history():
    return await (
        history_service.list_history()
    )