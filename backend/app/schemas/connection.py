# app/schemas/connection.py

from datetime import datetime
from pydantic import BaseModel
from pydantic import Field


class ConnectionTestRequest(BaseModel):
    engine: str = "postgres"
    host: str = ""
    port: int = 5432
    username: str = ""
    password: str = ""
    database: str = ""



class ConnectionTestResponse(BaseModel):
    success: bool

    latency_ms: float

    database_version: str | None = None

    error: str | None = None


class SavedConnection(BaseModel):
    id: str

    name: str

    engine: str

    host: str

    port: int

    username: str

    database: str

    created_at: str


class ConnectionCreate(BaseModel):
    name: str
    engine: str
    host: str
    port: int
    username: str = ""
    password: str = ""
    database: str = ""
    ssl_enabled: bool = False
    favorite: bool = False


class ConnectionUpdate(BaseModel):
    name: str | None = None
    engine: str | None = None
    host: str | None = None
    port: int | None = None
    username: str | None = None
    password: str | None = None
    database: str | None = None
    ssl_enabled: bool | None = None
    favorite: bool | None = None


class ConnectionResponse(BaseModel):
    id: int
    name: str
    engine: str
    host: str
    port: int
    username: str
    password: str
    database: str
    ssl_enabled: bool
    favorite: bool
    created_at: datetime | None = None

    class Config:
        from_attributes = True
