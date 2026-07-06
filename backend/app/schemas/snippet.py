# app/schemas/snippet.py

from pydantic import BaseModel


class SaveSnippetRequest(BaseModel):
    title: str

    query: str


class SnippetResponse(BaseModel):
    id: str

    title: str

    query: str