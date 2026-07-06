# app/api/routes/workspace.py

from fastapi import APIRouter

from app.schemas.workspace import (
    CloseTabRequest,
    CreateTabRequest,
)
from app.services.workspace_service import (
    workspace_service,
)

router = APIRouter()


@router.post("/tab")
async def create_tab(
    payload: CreateTabRequest,
):
    return await (
        workspace_service.create_tab(
            title=payload.title,
            connection_id=payload.connection_id,
        )
    )


@router.delete("/tab")
async def close_tab(
    payload: CloseTabRequest,
):
    return await (
        workspace_service.close_tab(
            payload.tab_id
        )
    )


@router.get("/tabs")
async def list_tabs():
    return await (
        workspace_service.list_tabs()
    )