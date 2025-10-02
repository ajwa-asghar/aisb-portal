"""
AI Skill Bridge - Demo Runner
Simulates 3 applicants for testing purposes
"""
import json
from datetime import datetime
from typing import List, Dict, Any
from sqlalchemy.orm import Session

from app.core.database import SessionLocal, Candidate, QuizQuestion, EmailLog
from app.core.config import settings

class DemoRunner:
    """Demo runner for simulating applicants and testing the system"""
    
    def __init__(self):
        self.db = SessionLocal()
    
    def create_demo_candidates(self) -> List[Dict[str, Any]]:
        """Create 3 demo candidates with realistic data"""
        demo_candidates = [
            {
                "email": "alice.johnson@university.edu",
                "name": "Alice Johnson",
                "phone": "+1-555-0101",
                "university": "Stanford University",
                "major": "Computer Science",
                "graduation_year": 2024,
                "gpa": 3.8,
                "experience_years": 2,
                "skills": json.dumps(["Python", "Machine Learning", "TensorFlow", "SQL", "Git"]),
                "motivation": "I'm passionate about AI and want to contribute to meaningful projects that can make a positive impact on society."
            },
            {
                "email": "bob.smith@tech.edu",
                "name": "Bob Smith",
                "phone": "+1-555-0102",
                "university": "MIT",
                "major": "Artificial Intelligence",
                "graduation_year": 2025,
                "gpa": 3.9,
                "experience_years": 1,
                "skills": json.dumps(["Python", "PyTorch", "Deep Learning", "Computer Vision", "NLP"]),
                "motivation": "I've been working on AI research projects and want to apply my skills in a real-world setting with industry experts."
            },
            {
                "email": "carol.davis@state.edu",
                "name": "Carol Davis",
                "phone": "+1-555-0103",
                "university": "UC Berkeley",
                "major": "Data Science",
                "graduation_year": 2024,
                "gpa": 3.7,
                "experience_years": 3,
                "skills": json.dumps(["Python", "R", "Statistics", "Data Analysis", "Machine Learning", "AWS"]),
                "motivation": "I love solving complex data problems and want to work on cutting-edge AI applications that can transform industries."
            }
        ]
        
        created_candidates = []
        for candidate_data in demo_candidates:
            # Check if candidate already exists
            existing = self.db.query(Candidate).filter(
                Candidate.email == candidate_data["email"]
            ).first()
            
            if not existing:
                candidate = Candidate(**candidate_data)
                self.db.add(candidate)
                created_candidates.append(candidate_data)
            else:
                created_candidates.append({
                    "email": existing.email,
                    "name": existing.name,
                    "status": existing.status
                })
        
        self.db.commit()
        return created_candidates
    
    def create_demo_quiz_questions(self) -> List[Dict[str, Any]]:
        """Create demo quiz questions for testing"""
        demo_questions = [
            {
                "question_text": "What is the primary purpose of gradient descent in machine learning?",
                "options": json.dumps([
                    "To increase the learning rate",
                    "To minimize the loss function",
                    "To maximize the accuracy",
                    "To normalize the data"
                ]),
                "correct_answer": 1,
                "difficulty": "medium",
                "topic": "Machine Learning Fundamentals"
            },
            {
                "question_text": "Which of the following is NOT a supervised learning algorithm?",
                "options": json.dumps([
                    "Linear Regression",
                    "K-Means Clustering",
                    "Random Forest",
                    "Support Vector Machine"
                ]),
                "correct_answer": 1,
                "difficulty": "easy",
                "topic": "Machine Learning Types"
            },
            {
                "question_text": "What does the term 'overfitting' refer to in machine learning?",
                "options": json.dumps([
                    "Model performs well on training data but poorly on test data",
                    "Model performs poorly on both training and test data",
                    "Model performs well on both training and test data",
                    "Model takes too long to train"
                ]),
                "correct_answer": 0,
                "difficulty": "medium",
                "topic": "Model Evaluation"
            }
        ]
        
        created_questions = []
        for question_data in demo_questions:
            question = QuizQuestion(**question_data)
            self.db.add(question)
            created_questions.append(question_data)
        
        self.db.commit()
        return created_questions
    
    def simulate_quiz_responses(self) -> Dict[str, Any]:
        """Simulate quiz responses for demo candidates"""
        candidates = self.db.query(Candidate).filter(
            Candidate.status == "applied"
        ).all()
        
        responses = {}
        for candidate in candidates:
            # Simulate different performance levels
            if "alice" in candidate.email.lower():
                score = 0.85  # High performer
            elif "bob" in candidate.email.lower():
                score = 0.92  # Top performer
            else:
                score = 0.78  # Good performer
            
            responses[candidate.email] = {
                "score": score,
                "answers": [1, 1, 0],  # Mock answers
                "time_taken": 45  # seconds
            }
            
            # Update candidate status
            candidate.status = "quiz_completed"
            candidate.quiz_score = score
            candidate.quiz_completed_at = datetime.utcnow()
        
        self.db.commit()
        return responses
    
    def get_demo_status(self) -> Dict[str, Any]:
        """Get current status of demo system"""
        total_candidates = self.db.query(Candidate).count()
        quiz_completed = self.db.query(Candidate).filter(
            Candidate.status == "quiz_completed"
        ).count()
        video_submitted = self.db.query(Candidate).filter(
            Candidate.status == "video_submitted"
        ).count()
        
        return {
            "total_candidates": total_candidates,
            "quiz_completed": quiz_completed,
            "video_submitted": video_submitted,
            "demo_mode": settings.demo_mode,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def reset_demo_data(self):
        """Reset all demo data (for testing)"""
        self.db.query(EmailLog).delete()
        self.db.query(Candidate).delete()
        self.db.query(QuizQuestion).delete()
        self.db.commit()
    
    def close(self):
        """Close database connection"""
        self.db.close()

def run_demo():
    """Run the demo simulation"""
    print("🚀 Starting AI Skill Bridge Demo...")
    
    demo = DemoRunner()
    
    try:
        # Create demo candidates
        print("📝 Creating demo candidates...")
        candidates = demo.create_demo_candidates()
        print(f"✅ Created {len(candidates)} demo candidates")
        
        # Create demo quiz questions
        print("❓ Creating demo quiz questions...")
        questions = demo.create_demo_quiz_questions()
        print(f"✅ Created {len(questions)} demo quiz questions")
        
        # Simulate quiz responses
        print("📊 Simulating quiz responses...")
        responses = demo.simulate_quiz_responses()
        print(f"✅ Simulated responses for {len(responses)} candidates")
        
        # Get final status
        status = demo.get_demo_status()
        print("📈 Demo Status:")
        print(f"   Total Candidates: {status['total_candidates']}")
        print(f"   Quiz Completed: {status['quiz_completed']}")
        print(f"   Video Submitted: {status['video_submitted']}")
        
        print("🎉 Demo completed successfully!")
        
    except Exception as e:
        print(f"❌ Demo failed: {str(e)}")
        raise
    finally:
        demo.close()

if __name__ == "__main__":
    run_demo()


