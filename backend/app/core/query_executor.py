# app/core/query_executor.py

from app.utils.logger import logger
from app.utils.timers import timer
from app.utils.validators import validate_query


class QueryExecutor:
    async def execute(
        self,
        connection,
        query: str,
    ):
        if not validate_query(query):
            raise Exception(
                "Unsafe query blocked"
            )

        try:
            with timer() as elapsed:
                rows = await connection.fetch(
                    query
                )

            parsed = [
                dict(row)
                for row in rows
            ]

            logger.info(
                f"Query executed | rows={len(parsed)}"
            )

            return {
                "success": True,
                "rows": parsed,
                "duration_ms": elapsed(),
            }

        except Exception as exc:
            logger.error(
                f"Query execution failed | {str(exc)}"
            )

            raise


query_executor = QueryExecutor()