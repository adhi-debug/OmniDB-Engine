import math
import asyncpg

from app.utils.logger import logger
from app.engines.postgres.queries import GET_FOREIGN_KEYS


class ERDService:
    async def generate_layout(
        self,
        schema_data: list,
        connection_string: str | None = None,
        engine: str | None = None,
    ):
        try:
            nodes = []
            edges = []

            # 1. Generate Nodes
            radius = 350
            center_x = 750
            center_y = 450

            total = len(schema_data)

            for index, table in enumerate(schema_data):
                angle = (
                    (2 * math.pi) / (total if total > 0 else 1)
                ) * index

                x = center_x + radius * math.cos(angle)
                y = center_y + radius * math.sin(angle)

                nodes.append(
                    {
                        "id": table["table"],
                        "label": table["table"],
                        "schema": table["schema"],
                        "x": round(x, 2),
                        "y": round(y, 2),
                        "columns": table["columns"],
                    }
                )

            # 2. Generate Edges (Foreign Key Relationships)
            if engine:
                engine = engine.lower()

            if engine == "postgres" and connection_string:
                try:
                    connection = await asyncpg.connect(connection_string)
                    fk_rows = await connection.fetch(GET_FOREIGN_KEYS)
                    await connection.close()
                    for row in fk_rows:
                        edges.append({
                            "from": row["table_name"],
                            "to": row["foreign_table_name"],
                            "label": row["column_name"]
                        })
                except Exception as exc:
                    logger.warning(f"Failed to fetch postgres foreign keys: {exc}")

            logger.info(
                f"ERD generated | nodes={len(nodes)} | edges={len(edges)}"
            )

            return {
                "success": True,
                "nodes": nodes,
                "edges": edges,
            }

        except Exception as exc:
            logger.error(
                f"ERD generation failed | {str(exc)}"
            )

            return {
                "success": False,
                "error": str(exc),
            }


erd_service = ERDService()