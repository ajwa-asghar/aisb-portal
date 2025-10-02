"""
AI Skill Bridge - Pydantic Schemas
"""
from datetime import datetime
from typing import Optional, Dict, Any, List
from pydantic import BaseModel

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

class QuizCreate(BaseModel):
    title: str
    questions: List[Dict[str, Any]]

class QuizResponse(BaseModel):
    id: str
    title: str
    questions: str  # JSON string
    created_at: datetime
    
    class Config:
        from_attributes = True

class EmailLogResponse(BaseModel):
    id: str
    to_email: str
    template_id: str
    vars: str  # JSON string
    sent_at: datetime
    status: str
    dev_sink_flag: bool
    
    class Config:
        from_attributes = True


