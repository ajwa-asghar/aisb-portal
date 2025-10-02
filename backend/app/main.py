"""
AI Skill Bridge - Main FastAPI Application
"""
import os
import sys
from pathlib import Path
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from app.models.database import get_db, Student, init_db
from app.tools.db_tool import reset_demo_db, list_all_students
from app.agents.application_agent import ApplicationAgent
from app.agents.quiz_generator_agent import QuizGeneratorAgent
from app.agents.quiz_evaluator_agent import QuizEvaluatorAgent
from app.agents.video_submission_agent import VideoSubmissionAgent
from app.agents.transcriber_agent import TranscriberAgent
from app.agents.video_scoring_agent import VideoScoringAgent
from app.agents.final_notification_agent import FinalNotificationAgent
from app.crew_orchestrator import AISkillBridgeCrew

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
        "implemented_steps": [
            "scaffold", 
            "application_agent", 
            "quiz_generator_agent",
            "quiz_evaluator_agent",
            "video_submission_agent",
            "transcriber_agent",
            "video_scoring_agent",
            "final_notification_agent",
            "crewai_orchestration"
        ],
        "student_count": student_count
    }

@app.post("/admin/run-demo")
async def run_demo():
    """Reset demo DB and insert 3 students"""
    try:
        reset_demo_db()
        students = list_all_students()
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

@app.post("/admin/run-quiz-generator-agent")
async def run_quiz_generator_agent():
    """Run the Quiz Generator Agent"""
    try:
        agent = QuizGeneratorAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz Generator Agent failed: {str(e)}")

@app.post("/admin/run-quiz-evaluator-agent")
async def run_quiz_evaluator_agent():
    """Run the Quiz Evaluator Agent"""
    try:
        agent = QuizEvaluatorAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz Evaluator Agent failed: {str(e)}")

@app.post("/admin/run-video-submission-agent")
async def run_video_submission_agent():
    """Run the Video Submission Agent"""
    try:
        agent = VideoSubmissionAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video Submission Agent failed: {str(e)}")

@app.post("/admin/run-transcriber-agent")
async def run_transcriber_agent():
    """Run the Transcriber Agent"""
    try:
        agent = TranscriberAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transcriber Agent failed: {str(e)}")

@app.post("/admin/run-video-scoring-agent")
async def run_video_scoring_agent():
    """Run the Video Scoring Agent"""
    try:
        agent = VideoScoringAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Video Scoring Agent failed: {str(e)}")

@app.post("/admin/run-final-notification-agent")
async def run_final_notification_agent():
    """Run the Final Notification Agent"""
    try:
        agent = FinalNotificationAgent()
        result = agent.run()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Final Notification Agent failed: {str(e)}")

@app.post("/admin/run-full-workflow")
async def run_full_workflow():
    """Run the complete AI Skill Bridge workflow"""
    try:
        crew = AISkillBridgeCrew()
        result = crew.run_full_workflow()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Full workflow failed: {str(e)}")

@app.post("/admin/run-crewai-workflow")
async def run_crewai_workflow():
    """Run the CrewAI orchestrated workflow"""
    try:
        crew = AISkillBridgeCrew()
        result = crew.run_crewai_workflow()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"CrewAI workflow failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
