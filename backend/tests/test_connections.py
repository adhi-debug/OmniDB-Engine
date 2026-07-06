# tests/test_connections.py
import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert json_data["status"] == "running"

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    json_data = response.json()
    assert json_data["success"] is True
    assert json_data["status"] == "healthy"

def test_list_connections():
    response = client.get("/api/connection/")
    assert response.status_code == 200
    conns = response.json()
    assert isinstance(conns, list)
    assert all(conn["engine"] in {"postgres", "mongodb"} for conn in conns)

@patch("app.services.connection_service.EngineFactory.create")
def test_connection_test(mock_create):
    mock_connector = AsyncMock()
    mock_connector.connect = AsyncMock()
    mock_connector.disconnect = AsyncMock()
    
    mock_client = MagicMock()
    mock_client.admin.command = AsyncMock(return_value={"version": "7.0.0"})
    mock_connector.client = mock_client
    
    mock_create.return_value = mock_connector

    payload = {
        "engine": "mongodb",
        "host": "localhost",
        "port": 27017,
        "username": "",
        "password": "",
        "database": "admin"
    }
    response = client.post("/api/connection/test", json=payload)
    assert response.status_code == 200
    result = response.json()
    assert result["success"] is True
    assert result["database_version"] == "7.0.0"

def test_create_and_delete_connection():
    # Create
    payload = {
        "name": "test-temp-connection",
        "engine": "mongodb",
        "host": "localhost",
        "port": 27017,
        "username": "",
        "password": "",
        "database": "admin",
        "ssl_enabled": False,
        "favorite": False
    }
    response = client.post("/api/connection/", json=payload)
    assert response.status_code == 200
    created = response.json()
    assert created["name"] == "test-temp-connection"
    conn_id = created["id"]

    # Delete
    del_response = client.delete(f"/api/connection/{conn_id}")
    assert del_response.status_code == 200
    assert del_response.json()["success"] is True
