# app/core/schema_introspector.py

from app.utils.logger import logger


class SchemaIntrospector:
    async def postgres(
        self,
        connection,
    ):
        try:
            tables = await connection.fetch(
                """
                SELECT
                    table_schema,
                    table_name
                FROM information_schema.tables
                WHERE table_type = 'BASE TABLE'
                AND table_schema NOT IN (
                    'information_schema',
                    'pg_catalog'
                )
                ORDER BY table_name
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

            logger.info(
                f"Schema introspected | tables={len(schema_tree)}"
            )

            return schema_tree

        except Exception as exc:
            logger.error(
                f"Schema introspection failed | {str(exc)}"
            )

            raise


schema_introspector = SchemaIntrospector()