from app.engines import EngineFactory
from app.schemas.connection import (
    ConnectionTestRequest,
    ConnectionTestResponse,
)
from app.utils.logger import logger
from app.utils.timers import timer
from app.database.session import SessionLocal
from app.database.connection_repository import ConnectionRepository


class ConnectionService:
    async def get_all_connections(self):
        db = SessionLocal()
        try:
            repo = ConnectionRepository(db)
            return repo.get_all()
        finally:
            db.close()

    async def create_connection(self, payload):
        db = SessionLocal()
        try:
            repo = ConnectionRepository(db)
            conn_dict = payload.model_dump()
            return repo.create(conn_dict)
        finally:
            db.close()

    async def update_connection(self, connection_id: int, payload):
        db = SessionLocal()
        try:
            repo = ConnectionRepository(db)
            conn = repo.get_by_id(connection_id)
            if not conn:
                return None
            for key, val in payload.model_dump(exclude_unset=True).items():
                setattr(conn, key, val)
            db.commit()
            db.refresh(conn)
            return conn
        finally:
            db.close()

    async def delete_connection(self, connection_id: int):
        db = SessionLocal()
        try:
            repo = ConnectionRepository(db)
            return repo.remove(connection_id)
        finally:
            db.close()

    async def test_connection(
        self,
        payload: ConnectionTestRequest,
    ) -> ConnectionTestResponse:
        engine_type = payload.engine.lower()

        # Build kwargs for EngineFactory
        kwargs = {}
        if engine_type == "postgres":
            kwargs = {
                "host": payload.host,
                "port": payload.port,
                "username": payload.username,
                "password": payload.password,
                "database": payload.database,
            }
        elif engine_type == "mongodb":
            uri = payload.host
            if not uri.startswith("mongodb://") and not uri.startswith("mongodb+srv://"):
                if payload.username and payload.password:
                    uri = f"mongodb://{payload.username}:{payload.password}@{payload.host}:{payload.port}/{payload.database}"
                else:
                    uri = f"mongodb://{payload.host}:{payload.port}"
            kwargs = {
                "uri": uri,
                "database": payload.database or "admin",
            }
        else:
            return ConnectionTestResponse(
                success=False,
                latency_ms=0,
                error=f"Unsupported engine type: {payload.engine}",
            )

        connector = EngineFactory.create(engine_type, **kwargs)

        try:
            with timer() as elapsed:
                await connector.connect()

                # Get version based on database engine
                version = "Unknown"
                if engine_type == "postgres":
                    version = await connector.version()
                elif engine_type == "mongodb":
                    build_info = await connector.client.admin.command("buildInfo")
                    version = build_info.get("version", "Unknown")

            await connector.disconnect()

            logger.info(
                f"Connection successful | {payload.engine} | {payload.host or payload.database}"
            )

            return ConnectionTestResponse(
                success=True,
                latency_ms=elapsed(),
                database_version=version,
            )

        except Exception as exc:
            logger.error(f"Connection failed | {payload.engine} | {str(exc)}")

            try:
                await connector.disconnect()
            except Exception:
                pass

            return ConnectionTestResponse(
                success=False,
                latency_ms=0,
                error=str(exc),
            )


connection_service = ConnectionService()
