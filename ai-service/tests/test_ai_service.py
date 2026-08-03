from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"

def test_health_endpoint():
    response = client.get("/api/v1/ai/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "HEALTHY"

def test_model_info_endpoint():
    response = client.get("/api/v1/ai/model-info")
    assert response.status_code == 200
    data = response.json()
    assert "supportedCategories" in data

def test_priority_endpoint():
    payload = {"category": "OPEN_DRAIN", "severity": "HIGH"}
    response = client.post("/api/v1/ai/priority", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "predictedPriority" in data

def test_department_endpoint():
    payload = {"category": "POTHOLE"}
    response = client.post("/api/v1/ai/department", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "recommendedDepartmentCode" in data
