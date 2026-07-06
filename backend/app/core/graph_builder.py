# app/core/graph_builder.py

from app.utils.logger import logger


class GraphBuilder:
    async def build(
        self,
        schema_data: list,
    ):
        try:
            nodes = []
            edges = []

            for table in schema_data:
                nodes.append(
                    {
                        "id": table["table"],
                        "label": table["table"],
                        "schema": table["schema"],
                        "columns": table["columns"],
                    }
                )

            logger.info(
                f"Graph built | nodes={len(nodes)}"
            )

            return {
                "nodes": nodes,
                "edges": edges,
            }

        except Exception as exc:
            logger.error(
                f"Graph build failed | {str(exc)}"
            )

            raise


graph_builder = GraphBuilder()