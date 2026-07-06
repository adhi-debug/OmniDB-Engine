# app/models/workspace.py

from datetime import datetime

from sqlalchemy import DateTime
from sqlalchemy import ForeignKey
from sqlalchemy import String
from sqlalchemy import Text
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.database.base import Base


class WorkspaceTabModel(Base):
    __tablename__ = "workspace_tabs"

    id: Mapped[str] = mapped_column(
        String(120),
        primary_key=True,
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    connection_id: Mapped[int] = mapped_column(
        ForeignKey("connections.id"),
    )

    query: Mapped[str] = mapped_column(
        Text,
        default="",
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )