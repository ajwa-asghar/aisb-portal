"""
AI Skill Bridge - Main FastAPI Application
"""
import os
import sys
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

# Add the project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from app.core.database import get_db, Student
from app.tools.db_tool import init_db, reset_demo_db, list_students
from app.agents.application_agent import ApplicationAgent

# Create FastAPI app
app = FastAPI(
    title="AI Skill Bridge",
    description="Admin-only system to select top AI-talented students",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    init_db()

@app.get("/health")
async def health_check(db: Session = Depends(get_db)):
    """Health check endpoint"""
    student_count = db.query(Student).count()
    return {
        "status": "ok",
        "implemented_steps": ["scaffold", "application_agent"],
        "student_count": student_count
    }

@app.post("/admin/run-demo")
async def run_demo():
    """Reset demo DB and insert 3 students"""
    try:
        reset_demo_db()
        students = list_students()
        return {
            "message": "Demo data reset successfully",
            "students": students
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Demo failed: {str(e)}")

@app.post("/admin/run-application-agent")
async def run_application_agent():
    """Run the Application Agent to process new applicants"""
    try:
        agent = ApplicationAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Application Agent failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )

