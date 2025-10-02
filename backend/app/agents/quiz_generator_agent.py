"""
AI Skill Bridge - Quiz Generator Agent
"""
from app.tools.openai_tool import generate_quiz_questions
from app.tools.db_tool import get_students_by_stage, update_stage
from app.tools.email_tool import send_template
import json

class QuizGeneratorAgent:
    """Agent responsible for generating quiz questions and sending them to students"""
    
    def __init__(self):
        self.name = "Quiz Generator Agent"
        self.description = "Generates AI-focused quiz questions and sends them to students"
    
    def run(self):
        """Run the quiz generator agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="quiz_sent"
        quiz_sent_students = get_students_by_stage("quiz_sent")
        
        if not quiz_sent_students:
            print("ℹ️  No students with stage='quiz_sent' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in quiz_sent_students:
            try:
                # Generate quiz questions
                quiz_result = generate_quiz_questions()
                
                if quiz_result["status"] == "success":
                    # Send quiz questions via email
                    email_result = send_template(
                        "quiz_questions", 
                        student["email"],
                        quiz_questions=quiz_result["questions"]
                    )
                    
                    if email_result["status"] in ["sent", "dev_sink"]:
                        # Update stage to "quiz_active"
                        update_success = update_stage(student["id"], "quiz_active")
                        
                        if update_success:
                            processed_count += 1
                            results.append({
                                "student_id": student["id"],
                                "email": student["email"],
                                "status": "success",
                                "message": "Quiz generated and sent",
                                "quiz_count": len(quiz_result["questions"]),
                                "email_status": email_result["status"]
                            })
                            print(f"✅ Generated and sent quiz to {student['email']} ({len(quiz_result['questions'])} questions)")
                        else:
                            results.append({
                                "student_id": student["id"],
                                "email": student["email"],
                                "status": "error",
                                "message": "Failed to update stage"
                            })
                            print(f"❌ Failed to update stage for {student['email']}")
                    else:
                        results.append({
                            "student_id": student["id"],
                            "email": student["email"],
                            "status": "error",
                            "message": f"Email failed: {email_result['message']}"
                        })
                        print(f"❌ Email failed for {student['email']}: {email_result['message']}")
                else:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": f"Quiz generation failed: {quiz_result['message']}"
                    })
                    print(f"❌ Quiz generation failed for {student['email']}: {quiz_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(quiz_sent_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_quiz_sent": len(quiz_sent_students),
            "results": results
        }


