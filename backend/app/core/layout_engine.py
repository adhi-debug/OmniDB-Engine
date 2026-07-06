# app/core/layout_engine.py

import math

from app.utils.logger import logger


class LayoutEngine:
    async def circular_layout(
        self,
        nodes: list,
    ):
        try:
            total = len(nodes)

            if total == 0:
                return nodes

            radius = 500
            center_x = 900
            center_y = 600

            positioned = []

            for index, node in enumerate(nodes):
                angle = (
                    (2 * math.pi) / total
                ) * index

                x = (
                    center_x
                    + radius * math.cos(angle)
                )

                y = (
                    center_y
                    + radius * math.sin(angle)
                )

                node["x"] = round(x, 2)
                node["y"] = round(y, 2)

                positioned.append(node)

            logger.info(
                f"Layout generated | nodes={len(positioned)}"
            )

            return positioned

        except Exception as exc:
            logger.error(
                f"Layout generation failed | {str(exc)}"
            )

            raise


layout_engine = LayoutEngine()