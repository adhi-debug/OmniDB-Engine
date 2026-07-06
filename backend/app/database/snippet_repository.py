# app/database/snippet_repository.py

from sqlalchemy.orm import Session

from app.database.repository import BaseRepository
from app.models.snippet import SnippetModel


class SnippetRepository(BaseRepository):
    def __init__(self, db: Session):
        super().__init__(db)

    def get_all(self):
        return (
            self.db.query(SnippetModel)
            .order_by(
                SnippetModel.created_at.desc()
            )
            .all()
        )

    def create(
        self,
        payload: dict,
    ):
        snippet = SnippetModel(**payload)

        return self.add(snippet)

    def delete_by_id(
        self,
        snippet_id: int,
    ):
        snippet = (
            self.db.query(SnippetModel)
            .filter(
                SnippetModel.id == snippet_id
            )
            .first()
        )

        if not snippet:
            return False

        self.delete(snippet)

        return True