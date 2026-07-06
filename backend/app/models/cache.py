# app/models/cache.py

from datetime import datetime

from sqlalchemy import DateTime
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.database.base import Base


class CacheModel(Base):
    __tablename__ = "cache"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True,
    )

    cache_key: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False,
    )

    cache_value: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )