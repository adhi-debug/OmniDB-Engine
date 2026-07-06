# app/api/routes/__init__.py

from app.api.routes.connection import (
    router as connection_router,
)
from app.api.routes.erd import (
    router as erd_router,
)
from app.api.routes.history import (
    router as history_router,
)
from app.api.routes.query import (
    router as query_router,
)
from app.api.routes.schema import (
    router as schema_router,
)
from app.api.routes.settings import (
    router as settings_router,
)
from app.api.routes.snippets import (
    router as snippets_router,
)
from app.api.routes.workspace import (
    router as workspace_router,
)

__all__ = [
    "connection_router",
    "query_router",
    "schema_router",
    "erd_router",
    "history_router",
    "snippets_router",
    "workspace_router",
    "settings_router",
]