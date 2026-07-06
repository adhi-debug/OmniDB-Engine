# app/core/connection_manager.py

from typing import Any

from app.utils.logger import logger


class ConnectionManager:
    def __init__(self):
        self.connections: dict[str, Any] = {}

    async def register(
        self,
        connection_id: str,
        connection: Any,
    ):
        self.connections[connection_id] = connection

        logger.info(
            f"Connection registered | {connection_id}"
        )

    async def get(
        self,
        connection_id: str,
    ):
        return self.connections.get(connection_id)

    async def remove(
        self,
        connection_id: str,
    ):
        connection = self.connections.pop(
            connection_id,
            None,
        )

        if connection:
            try:
                await connection.close()

            except Exception:
                pass

        logger.info(
            f"Connection removed | {connection_id}"
        )

    async def clear(self):
        for connection_id in list(
            self.connections.keys()
        ):
            await self.remove(connection_id)


connection_manager = ConnectionManager()