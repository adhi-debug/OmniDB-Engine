from fastapi import APIRouter

from app.schemas.connection import (
    ConnectionTestRequest,
    ConnectionTestResponse,
    ConnectionCreate,
    ConnectionUpdate,
    ConnectionResponse,
)

from app.services.connection_service import (
    connection_service,
)

router = APIRouter()


@router.post(
    "/test",
    response_model=ConnectionTestResponse,
)
async def test_connection(
    payload: ConnectionTestRequest,
):
    return await connection_service.test_connection(payload)


@router.get(
    "/",
    response_model=list[ConnectionResponse],
)
async def list_connections():
    """
    Return only saved connections.
    No automatic seeding.
    No demo credentials.
    """

    conns = await connection_service.get_all_connections()

    valid_engines = {
        "postgres",
        "mongodb",
    }

    return [
        c
        for c in conns
        if c.engine in valid_engines
    ]


@router.post(
    "/",
    response_model=ConnectionResponse,
)
async def create_connection(
    payload: ConnectionCreate,
):
    return await connection_service.create_connection(
        payload
    )


@router.put(
    "/{id}",
    response_model=ConnectionResponse,
)
async def update_connection(
    id: int,
    payload: ConnectionUpdate,
):
    return await connection_service.update_connection(
        id,
        payload,
    )


@router.delete("/{id}")
async def delete_connection(id: int):
    success = await connection_service.delete_connection(
        id
    )

    return {
        "success": success
    }
