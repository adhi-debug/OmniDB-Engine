# app/engines/postgres/introspection.py

class PostgresIntrospection:
    async def tables(
        self,
        connection,
    ):
        return await connection.fetch(
            """
            SELECT
                table_schema,
                table_name
            FROM information_schema.tables
            WHERE table_schema NOT IN (
                'pg_catalog',
                'information_schema'
            )
            """
        )