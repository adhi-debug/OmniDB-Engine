# app/models/settings.py

from sqlalchemy import Boolean
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column

from app.database.base import Base


class SettingsModel(Base):
    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        autoincrement=True,
    )

    theme: Mapped[str] = mapped_column(
        String(50),
        default="retro-dark",
    )

    font_size: Mapped[int] = mapped_column(
        Integer,
        default=14,
    )

    telemetry_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
    )

    auto_save_workspace: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
    )