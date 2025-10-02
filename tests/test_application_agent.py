"""
AI Skill Bridge - Application Agent Tests
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.tools.db_tool import reset_demo_db, get_students_by_stage, update_stage
from app.agents.application_agent import ApplicationAgent

client = TestClient(app)

def test_application_agent_endpoint():
    """Test POST /admin/run-application-agent endpoint"""
    # First reset demo data to ensure we have students with stage="applied"
    client.post("/admin/run-demo")
    
    # Run the application agent
    response = client.post("/admin/run-application-agent")
    assert response.status_code == 200
    
    data = response.json()
    assert data["status"] == "success"
    assert "processed_count" in data
    assert "total_applied" in data
    assert "results" in data
    
    # Should have processed 3 students (from demo data)
    assert data["processed_count"] == 3
    assert data["total_applied"] == 3

def test_application_agent_direct():
    """Test ApplicationAgent directly"""
    # Reset demo data
    reset_demo_db()
    
    # Create agent and run
    agent = ApplicationAgent()
    result = agent.run()
    
    assert result["status"] == "success"
    assert result["processed_count"] == 3
    assert result["total_applied"] == 3
    assert len(result["results"]) == 3
    
    # Check that all students were processed successfully
    for student_result in result["results"]:
        assert student_result["status"] == "success"
        assert "student_id" in student_result
        assert "email" in student_result

def test_stage_updates():
    """Test that student stages are updated correctly"""
    # Reset demo data
    reset_demo_db()
    
    # Verify initial state
    applied_students = get_students_by_stage("applied")
    assert len(applied_students) == 3
    
    quiz_sent_students = get_students_by_stage("quiz_sent")
    assert len(quiz_sent_students) == 0
    
    # Run application agent
    agent = ApplicationAgent()
    agent.run()
    
    # Verify stage updates
    applied_students_after = get_students_by_stage("applied")
    assert len(applied_students_after) == 0
    
    quiz_sent_students_after = get_students_by_stage("quiz_sent")
    assert len(quiz_sent_students_after) == 3

def test_no_applied_students():
    """Test behavior when no students have stage='applied'"""
    # Reset demo data
    reset_demo_db()
    
    # Update all students to a different stage
    applied_students = get_students_by_stage("applied")
    for student in applied_students:
        update_stage(student["id"], "quiz_sent")
    
    # Run agent
    agent = ApplicationAgent()
    result = agent.run()
    
    assert result["status"] == "success"
    assert result["processed_count"] == 0
    assert result["total_applied"] == 0
    assert result["message"] == "No students to process"

def test_email_template_sending():
    """Test that email templates are sent correctly"""
    from app.tools.email_tool import send_template
    
    # Test quiz_invite template
    result = send_template("quiz_invite", "test@example.com")
    assert result["status"] == "stub"
    assert "test@example.com" in result["message"]
    
    # Test invalid template
    result = send_template("invalid_template", "test@example.com")
    assert result["status"] == "error"
    assert "not found" in result["message"]

def test_db_tool_methods():
    """Test the new db_tool methods"""
    # Reset demo data
    reset_demo_db()
    
    # Test get_students_by_stage
    applied_students = get_students_by_stage("applied")
    assert len(applied_students) == 3
    
    quiz_sent_students = get_students_by_stage("quiz_sent")
    assert len(quiz_sent_students) == 0
    
    # Test update_stage
    student_id = applied_students[0]["id"]
    success = update_stage(student_id, "quiz_sent")
    assert success == True
    
    # Verify update
    updated_students = get_students_by_stage("quiz_sent")
    assert len(updated_students) == 1
    assert updated_students[0]["id"] == student_id
    
    # Test invalid student ID
    success = update_stage("invalid_id", "quiz_sent")
    assert success == False

def test_health_endpoint_includes_application_agent():
    """Test that health endpoint includes application_agent in implemented_steps"""
    response = client.get("/health")
    assert response.status_code == 200
    
    data = response.json()
    assert "application_agent" in data["implemented_steps"]
    assert "scaffold" in data["implemented_steps"]


