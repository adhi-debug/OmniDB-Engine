# app/services/workspace_service.py

from app.utils.helpers import generate_id
from app.utils.logger import logger


class WorkspaceService:
    def __init__(self):
        self.tabs = []

    async def create_tab(
        self,
        title: str,
        connection_id: str,
    ):
        tab = {
            "id": generate_id("tab"),
            "title": title,
            "connection_id": connection_id,
            "query": "",
        }

        self.tabs.append(tab)

        logger.info(
            f"Workspace tab created | {tab['id']}"
        )

        return tab

    async def list_tabs(self):
        return self.tabs

    async def close_tab(
        self,
        tab_id: str,
    ):
        self.tabs = [
            tab
            for tab in self.tabs
            if tab["id"] != tab_id
        ]

        logger.info(
            f"Workspace tab closed | {tab_id}"
        )

        return {
            "success": True,
        }


workspace_service = WorkspaceService()