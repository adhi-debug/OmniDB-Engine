# app/database/history_repository.py

from sqlalchemy.orm import Session

from app.database.repository import BaseRepository
from app.models.history import QueryHistoryModel


class HistoryRepository(BaseRepository):
    def __init__(self, db: Session):
        super().__init__(db)

    def get_recent(
        self,
        limit: int = 100,
    ):
        return (
            self.db.query(QueryHistoryModel)
            .order_by(
                QueryHistoryModel.executed_at.desc()
            )
            .limit(limit)
            .all()
        )

    def create(
        self,
        payload: dict,
    ):
        entry = QueryHistoryModel(**payload)

        return self.add(entry)