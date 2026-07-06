# app/schemas/schema.py

from pydantic import BaseModel


class ColumnSchema(BaseModel):
    name: str

    type: str

    nullable: bool | None = None

    primary_key: bool | None = None

    foreign_key: bool | None = None


class TableSchema(BaseModel):
    schema_name: str

    table: str

    columns: list[ColumnSchema]


class SchemaTreeResponse(BaseModel):
    success: bool

    tables: list[TableSchema] | None = None

    error: str | None = None