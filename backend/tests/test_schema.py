# tests/test_schema.py
import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@patch("app.services.schema_service.asyncpg.connect")
def test_get_postgres_schema(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.fetch = AsyncMock(side_effect=[
        [{"table_schema": "public", "table_name": "users"}],
        [{"column_name": "id", "data_type": "uuid"}]
    ])
    mock_connect.return_value = mock_conn

    response = client.get("/api/schema/tree?connection_string=postgresql://localhost/db&engine=postgres")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert "tables" in json_data
    assert len(json_data["tables"]) > 0
    table0 = json_data["tables"][0]
    assert table0["table"] == "users"

def test_get_schema_invalid_engine():
    response = client.get("/api/schema/tree?connection_string=workspace.db&engine=invalid_engine")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is False
    assert "error" in json_data

