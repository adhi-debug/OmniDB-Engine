# tests/test_queries.py
import pytest
from unittest.mock import AsyncMock, patch
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

@patch("app.services.query_service.asyncpg.connect")
def test_run_postgres_query(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.fetch = AsyncMock(return_value=[{"id": 1, "name": "test"}])
    mock_connect.return_value = mock_conn

    payload = {
        "connection_string": "postgresql://dev:dev@localhost:5432/omnidb",
        "query": "SELECT id, name FROM users;",
        "engine": "postgres"
    }
    response = client.post("/api/query/run", json=payload)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert "rows" in json_data
    assert len(json_data["rows"]) == 1
    assert json_data["rows"][0]["id"] == 1
    mock_conn.close.assert_awaited_once()


@patch("app.services.query_service.asyncpg.connect")
def test_run_postgres_insert_displays_operation_result(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.execute = AsyncMock(return_value="INSERT 0 2")
    mock_connect.return_value = mock_conn

    response = client.post("/api/query/run", json={
        "connection_string": "postgresql://dev:dev@localhost:5432/omnidb",
        "query": "INSERT INTO users (name) VALUES ('one'), ('two');",
        "engine": "postgres",
    })

    result = response.json()
    assert result["success"] is True
    assert result["operation"] == "INSERT"
    assert result["row_count"] == 2
    assert result["rows"] == [{
        "operation": "INSERT",
        "status": "INSERT 0 2",
        "rows_affected": 2,
    }]
    mock_conn.close.assert_awaited_once()


@patch("app.services.query_service.asyncpg.connect")
def test_run_postgres_executes_only_requested_statement(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.execute = AsyncMock(return_value="CREATE TABLE")
    mock_connect.return_value = mock_conn

    response = client.post("/api/query/run", json={
        "connection_string": "postgresql://dev:dev@localhost:5432/omnidb",
        "query": "CREATE TABLE parent (id integer primary key); "
                 "INSERT INTO parent VALUES (1);",
        "statement_index": 0,
        "engine": "postgres",
    })

    assert response.json()["success"] is True
    mock_conn.execute.assert_awaited_once_with(
        "CREATE TABLE parent (id integer primary key)"
    )


@patch("app.services.query_service.asyncpg.connect")
def test_postgres_function_body_is_one_statement(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.execute = AsyncMock(return_value="CREATE FUNCTION")
    mock_connect.return_value = mock_conn
    function_sql = """CREATE FUNCTION touch_row() RETURNS trigger AS $body$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END;
    $body$ LANGUAGE plpgsql;"""

    response = client.post("/api/query/run", json={
        "connection_string": "postgresql://dev:dev@localhost:5432/omnidb",
        "query": function_sql,
        "engine": "postgres",
    })

    assert response.json()["success"] is True
    mock_conn.execute.assert_awaited_once_with(function_sql.rstrip(";"))

@patch("app.services.query_service.asyncpg.connect")
def test_run_invalid_query(mock_connect):
    mock_conn = AsyncMock()
    mock_conn.fetch = AsyncMock(side_effect=Exception("Table does not exist"))
    mock_connect.return_value = mock_conn

    payload = {
        "connection_string": "postgresql://dev:dev@localhost:5432/omnidb",
        "query": "SELECT * FROM non_existent;",
        "engine": "postgres"
    }
    response = client.post("/api/query/run", json=payload)
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is False
    assert "error" in json_data
    mock_conn.close.assert_awaited_once()
