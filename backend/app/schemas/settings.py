# app/schemas/settings.py

from pydantic import BaseModel


class AppSettingsResponse(BaseModel):
    app_name: str

    environment: str

    debug: bool

    max_query_rows: int