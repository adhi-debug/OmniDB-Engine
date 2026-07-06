
# app/schemas/__init__.py

from app.schemas.common import (
    ErrorResponse,
    SuccessResponse,
)
from app.schemas.connection import (
    ConnectionTestRequest,
    ConnectionTestResponse,
    SavedConnection,
)
from app.schemas.erd import (
    ERDEdge,
    ERDNode,
    ERDResponse,
)
from app.schemas.history import (
    HistoryItem,
    HistoryResponse,
)
from app.schemas.query import (
    QueryHistoryItem,
    QueryRequest,
    QueryResponse,
)
from app.schemas.schema import (
    ColumnSchema,
    SchemaTreeResponse,
    TableSchema,
)
from app.schemas.settings import (
    AppSettingsResponse,
)
from app.schemas.snippet import (
    SaveSnippetRequest,
    SnippetResponse,
)
from app.schemas.workspace import (
    CloseTabRequest,
    CreateTabRequest,
    WorkspaceTab,
)

__all__ = [
    "SuccessResponse",
    "ErrorResponse",
    "ConnectionTestRequest",
    "ConnectionTestResponse",
    "SavedConnection",
    "QueryRequest",
    "QueryResponse",
    "QueryHistoryItem",
    "ColumnSchema",
    "TableSchema",
    "SchemaTreeResponse",
    "ERDNode",
    "ERDEdge",
    "ERDResponse",
    "WorkspaceTab",
    "CreateTabRequest",
    "CloseTabRequest",
    "SaveSnippetRequest",
    "SnippetResponse",
    "HistoryItem",
    "HistoryResponse",
    "AppSettingsResponse",
]