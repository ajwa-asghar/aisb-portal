"""
AI Skill Bridge - Demo API Routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.core.database import get_db, Candidate, QuizQuestion
from app.demo.runner import DemoRunner

router = APIRouter()

@router.post("/run")
async def run_demo():
    """Run the complete demo simulation"""
    try:
        demo = DemoRunner()
        demo.create_demo_candidates()
        demo.create_demo_quiz_questions()
        demo.simulate_quiz_responses()
        status = demo.get_demo_status()
        demo.close()
        
        return {
            "message": "Demo completed successfully",
            "status": status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Demo failed: {str(e)}")

@router.get("/status")
async def get_demo_status(db: Session = Depends(get_db)):
    """Get current demo status"""
    demo = DemoRunner()
    status = demo.get_demo_status()
    demo.close()
    return status

@router.get("/candidates")
async def get_demo_candidates(db: Session = Depends(get_db)):
    """Get all demo candidates"""
    candidates = db.query(Candidate).all()
    return [
        {
            "id": c.id,
            "email": c.email,
            "name": c.name,
            "university": c.university,
            "status": c.status,
            "quiz_score": c.quiz_score,
            "created_at": c.created_at.isoformat() if c.created_at else None
        }
        for c in candidates
    ]

@router.get("/questions")
async def get_demo_questions(db: Session = Depends(get_db)):
    """Get all demo quiz questions"""
    questions = db.query(QuizQuestion).all()
    return [
        {
            "id": q.id,
            "question_text": q.question_text,
            "options": q.options,
            "correct_answer": q.correct_answer,
            "difficulty": q.difficulty,
            "topic": q.topic
        }
        for q in questions
    ]

@router.delete("/reset")
async def reset_demo_data():
    """Reset all demo data"""
    try:
        demo = DemoRunner()
        demo.reset_demo_data()
        demo.close()
        return {"message": "Demo data reset successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Reset failed: {str(e)}")


