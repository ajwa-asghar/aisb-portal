"""
AI Skill Bridge - Database Models
"""
import os
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Boolean, create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker
from pydantic import BaseModel
import uuid
import json

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dev.db")

Base = declarative_base()

class Student(Base):
    """Student model"""
    __tablename__ = "students"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    stage = Column(String(50), default="applied")  # applied, quiz_sent, quiz_assigned, quiz_passed, rejected, video_submitted, video_passed, interview_ready
    score_quiz = Column(Float)
    score_video = Column(Float)
    status = Column(String(50), default="active")  # active, inactive
    created_at = Column(DateTime, default=datetime.utcnow)

class Quiz(Base):
    """Quiz model"""
    __tablename__ = "quizzes"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    questions = Column(Text)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)

class QuizAssignment(Base):
    """Quiz assignment model"""
    __tablename__ = "quiz_assignments"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    quiz_id = Column(String, nullable=False)
    student_id = Column(String, nullable=False)
    assigned_at = Column(DateTime, default=datetime.utcnow)
    token = Column(String(255), unique=True, nullable=False)

class QuizResponse(Base):
    """Quiz response model"""
    __tablename__ = "quiz_responses"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String, nullable=False)
    quiz_id = Column(String, nullable=False)
    answers = Column(Text)  # JSON string
    raw_score = Column(Float)
    computed_score = Column(Float)
    started_at = Column(DateTime)
    finished_at = Column(DateTime)

class Video(Base):
    """Video model"""
    __tablename__ = "videos"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    student_id = Column(String, nullable=False)
    storage_url = Column(String(500))
    uploaded_at = Column(DateTime)
    duration_seconds = Column(Float)
    transcription_text = Column(Text)
    transcription_confidence = Column(Float)
    video_score = Column(Float)

class EmailLog(Base):
    """Email log model"""
    __tablename__ = "emails_log"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    to_email = Column(String(255), nullable=False)
    template_id = Column(String(100), nullable=False)
    vars = Column(Text)  # JSON string
    sent_at = Column(DateTime, default=datetime.utcnow)
    status = Column(String(50), default="sent")  # sent, failed, pending
    dev_sink_flag = Column(Boolean, default=False)

# Database setup
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)
