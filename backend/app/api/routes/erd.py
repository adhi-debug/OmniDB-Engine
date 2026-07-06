# app/api/routes/erd.py

from fastapi import APIRouter

from app.services.erd_service import (
    erd_service,
)
from app.services.schema_service import (
    schema_service,
)

router = APIRouter()


@router.get("/")
async def generate_erd(
    connection_string: str,
    engine: str | None = None,
):
    schema = await (
        schema_service
        .get_schema(
            connection_string,
            engine
        )
    )

    if not schema["success"]:
        return schema

    return await (
        erd_service.generate_layout(
            schema["tables"],
            connection_string=connection_string,
            engine=engine,
        )
    )