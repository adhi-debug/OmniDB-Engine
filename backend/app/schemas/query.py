# app/schemas/query.py

from pydantic import BaseModel
from pydantic import Field


class QueryRequest(BaseModel):
    connection_string: str
    query: str = Field(..., min_length=1)
    engine: str = "postgres"
    statement_index: int | None = None  # If set, run only this statement



class QueryResponse(BaseModel):
    success: bool

    execution_time_ms: float

    rows: list[dict]

    row_count: int

    error: str | None = None

    operation: str | None = None

    message: str | None = None


class QueryHistoryItem(BaseModel):
    query: str

    duration_ms: float

    status: str

    executed_at: str
