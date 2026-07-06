# app/core/workspace_manager.py

from app.utils.logger import logger


class WorkspaceManager:
    def __init__(self):
        self.active_tabs = {}

    async def open_tab(
        self,
        tab_id: str,
        payload: dict,
    ):
        self.active_tabs[tab_id] = payload

        logger.info(
            f"Workspace tab opened | {tab_id}"
        )

    async def close_tab(
        self,
        tab_id: str,
    ):
        if tab_id in self.active_tabs:
            del self.active_tabs[tab_id]

            logger.info(
                f"Workspace tab closed | {tab_id}"
            )

    async def get_tab(
        self,
        tab_id: str,
    ):
        return self.active_tabs.get(tab_id)

    async def list_tabs(self):
        return list(
            self.active_tabs.values()
        )


workspace_manager = WorkspaceManager()