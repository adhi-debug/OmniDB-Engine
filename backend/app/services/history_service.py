# app/services/history_service.py

from datetime import datetime


class HistoryService:
    def __init__(self):
        self.history = []

    async def add_history(
        self,
        query: str,
        duration_ms: float,
        status: str,
    ):
        entry = {
            "query": query,
            "duration_ms": duration_ms,
            "status": status,
            "executed_at": datetime.utcnow().isoformat(),
        }

        self.history.append(entry)

        return entry

    async def list_history(self):
        return self.history


history_service = HistoryService()