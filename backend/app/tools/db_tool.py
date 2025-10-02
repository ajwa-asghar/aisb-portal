"""
AI Skill Bridge - Database Tool
"""
from sqlalchemy.orm import Session
from app.models.database import SessionLocal, Student, Base, engine

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

def reset_demo_db():
    """Reset demo database and insert 3 students"""
    db = SessionLocal()
    try:
        # Clear existing students
        db.query(Student).delete()
        
        # Insert demo students
        demo_students = [
            {"name": "Test Admin", "email": "ajwaasghar22@gmail.com", "stage": "applied"},
            {"name": "Student A", "email": "studenta@example.com", "stage": "applied"},
            {"name": "Student B", "email": "studentb@example.com", "stage": "applied"}
        ]
        
        for student_data in demo_students:
            student = Student(**student_data)
            db.add(student)
        
        db.commit()
    finally:
        db.close()

def get_students_by_stage(stage: str):
    """Get students by stage"""
    db = SessionLocal()
    try:
        students = db.query(Student).filter(Student.stage == stage).all()
        return [
            {
                "id": s.id,
                "name": s.name,
                "email": s.email,
                "stage": s.stage,
                "score_quiz": s.score_quiz,
                "score_video": s.score_video,
                "status": s.status,
                "created_at": s.created_at.isoformat() if s.created_at else None
            }
            for s in students
        ]
    finally:
        db.close()

def list_all_students():
    """List all students"""
    db = SessionLocal()
    try:
        students = db.query(Student).all()
        return [
            {
                "id": s.id,
                "name": s.name,
                "email": s.email,
                "stage": s.stage,
                "score_quiz": s.score_quiz,
                "score_video": s.score_video,
                "status": s.status,
                "created_at": s.created_at.isoformat() if s.created_at else None
            }
            for s in students
        ]
    finally:
        db.close()

def update_stage(student_id: str, stage: str):
    """Update student stage"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            student.stage = stage
            db.commit()
            return True
        return False
    finally:
        db.close()

def update_quiz_score(student_id: str, score: int):
    """Update student quiz score"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            student.score_quiz = score
            db.commit()
            return True
        return False
    finally:
        db.close()

def update_video_score(student_id: str, score: int):
    """Update student video score"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            student.score_video = score
            db.commit()
            return True
        return False
    finally:
        db.close()

def update_video_url(student_id: str, video_url: str):
    """Update student video URL"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            # Store video URL in a custom field or JSON field
            # For now, we'll use the status field to store additional info
            student.status = f"video_url:{video_url}"
            db.commit()
            return True
        return False
    finally:
        db.close()

def update_transcript(student_id: str, transcript: str):
    """Update student transcript"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student:
            # Store transcript in status field (in real implementation, add transcript column)
            student.status = f"transcript:{transcript[:1000]}..." if len(transcript) > 1000 else f"transcript:{transcript}"
            db.commit()
            return True
        return False
    finally:
        db.close()

def get_student_transcript(student_id: str):
    """Get student transcript"""
    db = SessionLocal()
    try:
        student = db.query(Student).filter(Student.id == student_id).first()
        if student and student.status and student.status.startswith("transcript:"):
            transcript = student.status[10:]  # Remove "transcript:" prefix
            return {"transcript": transcript}
        return None
    finally:
        db.close()
