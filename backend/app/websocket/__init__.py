
# app/websocket/__init__.py

from app.websocket.events import (
    DATABASE_CONNECTED,
    DATABASE_DISCONNECTED,
    ERD_UPDATED,
    QUERY_COMPLETED,
    QUERY_FAILED,
    SCHEMA_UPDATED,
)
from app.websocket.handlers import (
    router,
)
from app.websocket.manager import (
    WebSocketManager,
    websocket_manager,
)

__all__ = [
    # manager
    "WebSocketManager",
    "websocket_manager",

    # router
    "router",

    # events
    "QUERY_COMPLETED",
    "QUERY_FAILED",
    "SCHEMA_UPDATED",
    "ERD_UPDATED",
    "DATABASE_CONNECTED",
    "DATABASE_DISCONNECTED",
]