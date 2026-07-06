# app/database/workspace_repository.py

from sqlalchemy.orm import Session

from app.database.repository import BaseRepository
from app.models.workspace import WorkspaceTabModel


class WorkspaceRepository(BaseRepository):
    def __init__(self, db: Session):
        super().__init__(db)

    def get_tabs(self):
        return (
            self.db.query(WorkspaceTabModel)
            .all()
        )

    def create_tab(
        self,
        payload: dict,
    ):
        tab = WorkspaceTabModel(**payload)

        return self.add(tab)

    def close_tab(
        self,
        tab_id: str,
    ):
        tab = (
            self.db.query(WorkspaceTabModel)
            .filter(
                WorkspaceTabModel.id == tab_id
            )
            .first()
        )

        if not tab:
            return False

        self.delete(tab)

        return True