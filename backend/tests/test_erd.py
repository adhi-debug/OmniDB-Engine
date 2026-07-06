# tests/test_erd.py
import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@patch("app.services.schema_service.SchemaService.get_schema")
def test_generate_erd_postgres(mock_get_schema):
    mock_get_schema.return_value = {
        "success": True,
        "tables": [
            {
                "schema": "public",
                "table": "users",
                "columns": [{"name": "id", "type": "uuid"}]
            }
        ]
    }
    response = client.get("/api/erd/?connection_string=postgresql://localhost/db&engine=postgres")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert "nodes" in json_data
    assert "edges" in json_data
    assert len(json_data["nodes"]) > 0

def test_generate_erd_invalid_connection():
    response = client.get("/api/erd/?connection_string=workspace.db&engine=invalid_engine")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is False
    assert "error" in json_data

