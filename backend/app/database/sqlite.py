# app/database/sqlite.py

from sqlalchemy.exc import SQLAlchemyError

from app.database.base import Base
from app.database.session import engine, SessionLocal
from app.utils.logger import logger


def initialize_database():
    try:
        from app.models import (
            CacheModel,
            ConnectionModel,
            QueryHistoryModel,
            SessionModel,
            SettingsModel,
            SnippetModel,
            WorkspaceTabModel,
        )

        Base.metadata.create_all(bind=engine)

        logger.info(
            "SQLite internal database initialized"
        )

        # Purge connection types that older versions exposed.
        _purge_unsupported_connections()

    except SQLAlchemyError as exc:
        logger.error(
            f"Database initialization failed | {str(exc)}"
        )

        raise


def _purge_unsupported_connections():
    """Remove saved connection types that are no longer supported."""
    try:
        from app.models.connection import ConnectionModel

        db = SessionLocal()
        try:
            stale = (
                db.query(ConnectionModel)
                .filter(ConnectionModel.engine.notin_(["postgres", "mongodb"]))
                .all()
            )
            if stale:
                for conn in stale:
                    logger.info(
                        f"Removing stale connection | engine={conn.engine} | name={conn.name}"
                    )
                    db.delete(conn)
                db.commit()
                logger.info(
                    f"Purged {len(stale)} unsupported connection(s) from workspace.db"
                )
        finally:
            db.close()
    except Exception as exc:
        logger.warning(f"Could not purge stale connections | {str(exc)}")
