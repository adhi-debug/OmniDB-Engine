# app/api/routes/snippets.py

from fastapi import APIRouter

from app.schemas.snippet import (
    SaveSnippetRequest,
)
from app.services.snippet_service import (
    snippet_service,
)

router = APIRouter()


@router.post("/")
async def save_snippet(
    payload: SaveSnippetRequest,
):
    return await (
        snippet_service.save_snippet(
            title=payload.title,
            query=payload.query,
        )
    )


@router.get("/")
async def list_snippets():
    return await (
        snippet_service.list_snippets()
    )