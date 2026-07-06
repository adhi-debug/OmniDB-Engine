# app/schemas/workspace.py

from pydantic import BaseModel


class WorkspaceTab(BaseModel):
    id: str

    title: str

    connection_id: str

    query: str


class CreateTabRequest(BaseModel):
    title: str

    connection_id: str


class CloseTabRequest(BaseModel):
    tab_id: str