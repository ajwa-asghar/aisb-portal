"""
AI Skill Bridge - Database Models and Configuration
"""
import os
from datetime import datetime
from typing import Optional
from sqlalchemy import Column, Integer, String, DateTime, Float, create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from pydantic import BaseModel
import uuid

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./dev.db")

Base = declarative_base()

class Student(Base):
    """Student model"""
    __tablename__ = "students"
    
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    stage = Column(String(50), default="applied")  # applied, quiz_sent, quiz_completed, video_requested, video_submitted, evaluated, selected, rejected
    score_quiz = Column(Float)
    score_video = Column(Float)
    status = Column(String(50), default="active")  # active, inactive
    created_at = Column(DateTime, default=datetime.utcnow)

# Pydantic schemas
class StudentCreate(BaseModel):
    name: str
    email: str
    stage: str = "applied"

class StudentResponse(BaseModel):
    id: str
    name: str
    email: str
    stage: str
    score_quiz: Optional[float] = None
    score_video: Optional[float] = None
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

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