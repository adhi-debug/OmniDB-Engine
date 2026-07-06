# app/engines/mongodb/connector.py

from motor.motor_asyncio import (
    AsyncIOMotorClient,
)

from app.utils.logger import logger


class MongoConnector:
    def __init__(
        self,
        uri,
        database,
    ):
        self.uri = uri
        self.database_name = database

        self.client = None
        self.database = None

    async def connect(self):
        self.client = AsyncIOMotorClient(
            self.uri
        )

        self.database = self.client[
            self.database_name
        ]

        logger.info(
            f"Mongo connected | {self.database_name}"
        )

        return self.database

    async def disconnect(self):
        if self.client:
            self.client.close()

    async def health(self):
        await self.client.admin.command(
            "ping"
        )

        return True