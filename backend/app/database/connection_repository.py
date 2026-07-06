# app/database/connection_repository.py

from sqlalchemy.orm import Session

from app.database.repository import BaseRepository
from app.models.connection import ConnectionModel


class ConnectionRepository(BaseRepository):
    def __init__(self, db: Session):
        super().__init__(db)

    def get_all(self):
        return (
            self.db.query(ConnectionModel)
            .order_by(ConnectionModel.created_at.desc())
            .all()
        )

    def get_by_id(self, connection_id: int):
        return (
            self.db.query(ConnectionModel)
            .filter(
                ConnectionModel.id == connection_id
            )
            .first()
        )

    def create(
        self,
        payload: dict,
    ):
        connection = ConnectionModel(**payload)

        return self.add(connection)

    def remove(
        self,
        connection_id: int,
    ):
        connection = self.get_by_id(
            connection_id
        )

        if not connection:
            return False

        self.delete(connection)

        return True