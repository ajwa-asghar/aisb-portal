"""
AI Skill Bridge - Database Tool
"""
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, Student, Base, engine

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

def add_student(name: str, email: str, stage: str = "applied"):
    """Add a new student"""
    db = SessionLocal()
    try:
        student = Student(name=name, email=email, stage=stage)
        db.add(student)
        db.commit()
        return student
    finally:
        db.close()

def list_students():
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
