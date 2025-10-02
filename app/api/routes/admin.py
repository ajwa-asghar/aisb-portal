"""
AI Skill Bridge - Admin API Routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from app.core.database import get_db, Candidate, QuizQuestion, EmailLog

router = APIRouter()

@router.get("/candidates")
async def get_all_candidates(db: Session = Depends(get_db)):
    """Get all candidates"""
    candidates = db.query(Candidate).all()
    return [
        {
            "id": c.id,
            "email": c.email,
            "name": c.name,
            "university": c.university,
            "status": c.status,
            "quiz_score": c.quiz_score,
            "video_score": c.video_score,
            "final_score": c.final_score,
            "created_at": c.created_at.isoformat() if c.created_at else None
        }
        for c in candidates
    ]

@router.get("/candidates/{candidate_id}")
async def get_candidate(candidate_id: int, db: Session = Depends(get_db)):
    """Get specific candidate details"""
    candidate = db.query(Candidate).filter(Candidate.id == candidate_id).first()
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    return {
        "id": candidate.id,
        "email": candidate.email,
        "name": candidate.name,
        "phone": candidate.phone,
        "university": candidate.university,
        "major": candidate.major,
        "graduation_year": candidate.graduation_year,
        "gpa": candidate.gpa,
        "experience_years": candidate.experience_years,
        "skills": candidate.skills,
        "motivation": candidate.motivation,
        "status": candidate.status,
        "quiz_score": candidate.quiz_score,
        "video_score": candidate.video_score,
        "final_score": candidate.final_score,
        "created_at": candidate.created_at.isoformat() if candidate.created_at else None,
        "updated_at": candidate.updated_at.isoformat() if candidate.updated_at else None
    }

@router.get("/stats")
async def get_admin_stats(db: Session = Depends(get_db)):
    """Get admin dashboard statistics"""
    total_candidates = db.query(Candidate).count()
    applied = db.query(Candidate).filter(Candidate.status == "applied").count()
    quiz_completed = db.query(Candidate).filter(Candidate.status == "quiz_completed").count()
    video_submitted = db.query(Candidate).filter(Candidate.status == "video_submitted").count()
    selected = db.query(Candidate).filter(Candidate.status == "selected").count()
    rejected = db.query(Candidate).filter(Candidate.status == "rejected").count()
    
    return {
        "total_candidates": total_candidates,
        "applied": applied,
        "quiz_completed": quiz_completed,
        "video_submitted": video_submitted,
        "selected": selected,
        "rejected": rejected
    }

@router.get("/questions")
async def get_all_questions(db: Session = Depends(get_db)):
    """Get all quiz questions"""
    questions = db.query(QuizQuestion).all()
    return [
        {
            "id": q.id,
            "question_text": q.question_text,
            "options": q.options,
            "correct_answer": q.correct_answer,
            "difficulty": q.difficulty,
            "topic": q.topic,
            "created_at": q.created_at.isoformat() if q.created_at else None
        }
        for q in questions
    ]

@router.get("/email-logs")
async def get_email_logs(db: Session = Depends(get_db)):
    """Get email logs"""
    logs = db.query(EmailLog).all()
    return [
        {
            "id": log.id,
            "candidate_id": log.candidate_id,
            "email_type": log.email_type,
            "recipient_email": log.recipient_email,
            "subject": log.subject,
            "sent_at": log.sent_at.isoformat() if log.sent_at else None,
            "status": log.status
        }
        for log in logs
    ]


