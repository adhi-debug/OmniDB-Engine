# app/api/routes/query.py

from fastapi import APIRouter

from app.schemas.query import (
    QueryRequest,
    QueryResponse,
)
from app.services.query_service import (
    query_service,
)

router = APIRouter()


@router.post(
    "/run",
    response_model=QueryResponse,
)
async def run_query(
    payload: QueryRequest,
):
    return await query_service.execute(
        payload
    )