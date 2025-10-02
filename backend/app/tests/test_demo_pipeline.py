"""
AI Skill Bridge - Demo Pipeline Tests
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.models.database import init_db

# Initialize database before tests
init_db()

client = TestClient(app)

def test_health_endpoint():
    """Test health check endpoint"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "implemented_steps" in data
    assert "student_count" in data
    assert "scaffold" in data["implemented_steps"]

def test_run_demo():
    """Test POST /admin/run-demo endpoint"""
    response = client.post("/admin/run-demo")
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Demo data reset successfully"
    assert "students" in data
    assert len(data["students"]) == 3
    
    # Check specific students
    student_emails = [s["email"] for s in data["students"]]
    assert "ajwaasghar22@gmail.com" in student_emails
    assert "studenta@example.com" in student_emails
    assert "studentb@example.com" in student_emails
    
    # Check student structure
    for student in data["students"]:
        assert "id" in student
        assert "name" in student
        assert "email" in student
        assert "stage" in student
        assert student["stage"] == "applied"

def test_demo_pipeline():
    """Test complete demo pipeline"""
    # Run demo
    response = client.post("/admin/run-demo")
    assert response.status_code == 200
    
    # Check health endpoint shows correct student count
    health_response = client.get("/health")
    assert health_response.status_code == 200
    health_data = health_response.json()
    assert health_data["student_count"] == 3
