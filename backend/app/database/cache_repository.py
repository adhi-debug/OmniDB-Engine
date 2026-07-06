# app/database/cache_repository.py

from sqlalchemy.orm import Session

from app.database.repository import BaseRepository
from app.models.cache import CacheModel


class CacheRepository(BaseRepository):
    def __init__(self, db: Session):
        super().__init__(db)

    def get(
        self,
        cache_key: str,
    ):
        return (
            self.db.query(CacheModel)
            .filter(
                CacheModel.cache_key == cache_key
            )
            .first()
        )

    def set(
        self,
        cache_key: str,
        cache_value: str,
    ):
        existing = self.get(cache_key)

        if existing:
            existing.cache_value = cache_value

            self.update()

            return existing

        cache = CacheModel(
            cache_key=cache_key,
            cache_value=cache_value,
        )

        return self.add(cache)