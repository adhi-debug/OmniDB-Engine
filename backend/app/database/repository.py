# app/database/repository.py

from sqlalchemy.orm import Session

from app.utils.logger import logger


class BaseRepository:
    def __init__(self, db: Session):
        self.db = db

    def add(self, entity):
        try:
            self.db.add(entity)

            self.db.commit()

            self.db.refresh(entity)

            return entity

        except Exception as exc:
            self.db.rollback()

            logger.error(
                f"Insert failed | {str(exc)}"
            )

            raise

    def delete(self, entity):
        try:
            self.db.delete(entity)

            self.db.commit()

        except Exception as exc:
            self.db.rollback()

            logger.error(
                f"Delete failed | {str(exc)}"
            )

            raise

    def update(self):
        try:
            self.db.commit()

        except Exception as exc:
            self.db.rollback()

            logger.error(
                f"Update failed | {str(exc)}"
            )

            raise