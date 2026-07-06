# app/services/snippet_service.py

from app.utils.helpers import generate_id


class SnippetService:
    def __init__(self):
        self.snippets = []

    async def save_snippet(
        self,
        title: str,
        query: str,
    ):
        snippet = {
            "id": generate_id("snippet"),
            "title": title,
            "query": query,
        }

        self.snippets.append(snippet)

        return snippet

    async def list_snippets(self):
        return self.snippets

    async def delete_snippet(
        self,
        snippet_id: str,
    ):
        self.snippets = [
            snippet
            for snippet in self.snippets
            if snippet["id"] != snippet_id
        ]

        return {
            "success": True,
        }


snippet_service = SnippetService()