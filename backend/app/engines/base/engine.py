# app/engines/base/engine.py

from app.engines.base.types import (
    DatabaseEngine,
)
from app.engines.mongodb.connector import (
    MongoConnector,
)
from app.engines.postgres.connector import (
    PostgresConnector,
)


class EngineFactory:
    @staticmethod
    def create(
        engine: str,
        **kwargs,
    ):
        if engine == DatabaseEngine.POSTGRES:
            return PostgresConnector(**kwargs)

        if engine == DatabaseEngine.MONGODB:
            return MongoConnector(**kwargs)

        raise ValueError(
            f"Unsupported engine: {engine}"
        )