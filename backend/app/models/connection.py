# app/models/connection.py

from datetime import datetime

from sqlalchemy import Boolean
from sqlalchemy import DateTime
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.database.base import Base


class ConnectionModel(Base):
    __tablename__ = "connections"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True,
    )

    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False,
    )

    engine: Mapped[str] = mapped_column(
        String(40),
        nullable=False,
    )

    host: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    port: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    username: Mapped[str] = mapped_column(
        String(120),
        nullable=False,
    )

    password: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )

    database: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    ssl_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    favorite: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )