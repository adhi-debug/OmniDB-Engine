# app/api/routes/schema.py

from fastapi import APIRouter

from app.services.schema_service import (
    schema_service,
)

router = APIRouter()


@router.get("/tree")
async def get_schema_tree(
    connection_string: str,
    engine: str | None = None,
):
    return await (
        schema_service
        .get_schema(
            connection_string,
            engine
        )
    )