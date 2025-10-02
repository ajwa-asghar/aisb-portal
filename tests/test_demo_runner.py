"""
AI Skill Bridge - Demo Runner Tests
"""
import pytest
from app.demo.runner import DemoRunner
from app.core.database import Candidate, QuizQuestion

def test_demo_runner_creation(demo_runner):
    """Test demo runner can be created"""
    assert demo_runner is not None
    assert demo_runner.db is not None

def test_create_demo_candidates(demo_runner):
    """Test creating demo candidates"""
    candidates = demo_runner.create_demo_candidates()
    assert len(candidates) == 3
    
    # Check candidate data structure
    for candidate in candidates:
        assert "email" in candidate
        assert "name" in candidate
        assert "university" in candidate
        assert "skills" in candidate

def test_create_demo_questions(demo_runner):
    """Test creating demo quiz questions"""
    questions = demo_runner.create_demo_questions()
    assert len(questions) == 3
    
    # Check question data structure
    for question in questions:
        assert "question_text" in question
        assert "options" in question
        assert "correct_answer" in question
        assert "difficulty" in question

def test_simulate_quiz_responses(demo_runner):
    """Test simulating quiz responses"""
    # First create candidates
    demo_runner.create_demo_candidates()
    
    # Then simulate responses
    responses = demo_runner.simulate_quiz_responses()
    assert len(responses) == 3
    
    # Check response data structure
    for email, response in responses.items():
        assert "score" in response
        assert "answers" in response
        assert "time_taken" in response
        assert 0 <= response["score"] <= 1

def test_get_demo_status(demo_runner):
    """Test getting demo status"""
    status = demo_runner.get_demo_status()
    assert "total_candidates" in status
    assert "quiz_completed" in status
    assert "video_submitted" in status
    assert "demo_mode" in status
    assert "timestamp" in status

def test_reset_demo_data(demo_runner):
    """Test resetting demo data"""
    # Create some data first
    demo_runner.create_demo_candidates()
    demo_runner.create_demo_questions()
    
    # Reset data
    demo_runner.reset_demo_data()
    
    # Check that data is cleared
    status = demo_runner.get_demo_status()
    assert status["total_candidates"] == 0


