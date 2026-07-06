# app/engines/postgres/connector.py

import asyncpg

from app.utils.logger import logger


class PostgresConnector:
    def __init__(
        self,
        host,
        port,
        username,
        password,
        database,
    ):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.database = database

        self.connection = None

    async def connect(self):
        self.connection = (
            await asyncpg.connect(
                host=self.host,
                port=self.port,
                user=self.username,
                password=self.password,
                database=self.database,
            )
        )

        logger.info(
            f"Postgres connected | {self.database}"
        )

        return self.connection

    async def disconnect(self):
        if self.connection:
            await self.connection.close()

    async def version(self):
        row = await self.connection.fetchrow(
            "SELECT version();"
        )

        return row["version"]

    async def health(self):
        await self.connection.execute(
            "SELECT 1"
        )

        return True