# app/schemas/history.py

from pydantic import BaseModel


class HistoryItem(BaseModel):
    query: str

    duration_ms: float

    status: str

    executed_at: str


class HistoryResponse(BaseModel):
    items: list[HistoryItem]