# app/database/seed.py

from sqlalchemy.orm import Session

from app.models.settings import SettingsModel


def seed_defaults(db: Session):
    existing = (
        db.query(SettingsModel)
        .first()
    )

    if existing:
        return

    settings = SettingsModel(
        theme="retro-dark",
        font_size=14,
        telemetry_enabled=False,
        auto_save_workspace=True,
    )

    db.add(settings)

    db.commit()