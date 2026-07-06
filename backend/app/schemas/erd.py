# app/schemas/erd.py

from pydantic import BaseModel


class ERDNode(BaseModel):
    id: str

    label: str

    schema_name: str

    x: float

    y: float

    columns: list[dict]


class ERDEdge(BaseModel):
    source: str

    target: str

    label: str | None = None


class ERDResponse(BaseModel):
    success: bool

    nodes: list[ERDNode]

    edges: list[ERDEdge]

    error: str | None = None