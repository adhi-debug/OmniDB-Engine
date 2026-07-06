import asyncpg
import re
from motor.motor_asyncio import AsyncIOMotorClient

from app.utils.logger import logger
from app.engines.mongodb.schema_inference import MongoSchemaInference


class SchemaService:
    async def get_schema(
        self,
        connection_string: str,
        engine: str | None = None,
    ):
        # Auto-detect engine if not provided
        if not engine:
            if connection_string.startswith("postgresql://") or connection_string.startswith("postgres://"):
                engine = "postgres"
            elif connection_string.startswith("mongodb://") or connection_string.startswith("mongodb+srv://"):
                engine = "mongodb"
            else:
                engine = "postgres"

        engine = engine.lower()

        if engine == "postgres":
            return await self.get_postgres_schema(connection_string)
        elif engine == "mongodb":
            return await self.get_mongodb_schema(connection_string)
        else:
            return {
                "success": False,
                "error": f"Unsupported database engine for schema: {engine}"
            }

    async def get_postgres_schema(
        self,
        connection_string: str,
    ):
        try:
            connection = await asyncpg.connect(
                connection_string
            )

            tables = await connection.fetch(
                """
                SELECT
                    table_schema,
                    table_name
                FROM information_schema.tables
                WHERE table_type = 'BASE TABLE'
                AND table_schema NOT IN (
                    'pg_catalog',
                    'information_schema'
                )
                ORDER BY table_schema, table_name
                """
            )

            schema_tree = []

            for table in tables:
                columns = await connection.fetch(
                    """
                    SELECT
                        column_name,
                        data_type
                    FROM information_schema.columns
                    WHERE table_schema = $1
                    AND table_name = $2
                    """,
                    table["table_schema"],
                    table["table_name"],
                )

                schema_tree.append(
                    {
                        "schema": table["table_schema"],
                        "table": table["table_name"],
                        "columns": [
                            {
                                "name": column["column_name"],
                                "type": column["data_type"],
                            }
                            for column in columns
                        ],
                    }
                )

            await connection.close()

            logger.info(
                f"Schema loaded | postgres | tables={len(schema_tree)}"
            )

            return {
                "success": True,
                "tables": schema_tree,
            }

        except Exception as exc:
            logger.error(
                f"Schema introspection failed | postgres | {str(exc)}"
            )

            return {
                "success": False,
                "error": str(exc),
            }

    async def get_mongodb_schema(self, connection_string: str):
        try:
            db_name = "admin"
            match_db = re.search(r"/([^/?]+)(?:\?|$)", connection_string)
            if match_db:
                db_name = match_db.group(1)

            client = AsyncIOMotorClient(connection_string)
            try:
                database = client[db_name]
                collections = await database.list_collection_names()
                schema_tree = []
                inference = MongoSchemaInference()

                for col_name in collections:
                    fields = await inference.infer(database[col_name])
                    schema_tree.append({
                        "schema": db_name,
                        "table": col_name,
                        "columns": [
                            {
                               "name": field,
                               "type": "oid" if field == "_id" else "any"
                            }
                            for field in fields
                        ]
                    })

                logger.info(
                    f"Schema loaded | mongodb | collections={len(schema_tree)}"
                )

                return {
                    "success": True,
                    "tables": schema_tree,
                }
            finally:
                client.close()
        except Exception as exc:
            logger.error(
                f"Schema introspection failed | mongodb | {str(exc)}"
            )
            return {
                "success": False,
                "error": str(exc),
            }


schema_service = SchemaService()