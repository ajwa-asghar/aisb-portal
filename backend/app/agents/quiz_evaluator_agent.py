"""
AI Skill Bridge - Quiz Evaluator Agent
"""
from app.tools.openai_tool import evaluate_quiz_responses
from app.tools.db_tool import get_students_by_stage, update_stage, update_quiz_score
from app.tools.email_tool import send_template
import json

class QuizEvaluatorAgent:
    """Agent responsible for evaluating quiz responses and scoring students"""
    
    def __init__(self):
        self.name = "Quiz Evaluator Agent"
        self.description = "Evaluates quiz responses and scores students"
    
    def run(self):
        """Run the quiz evaluator agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="quiz_active" (who have submitted responses)
        quiz_active_students = get_students_by_stage("quiz_active")
        
        if not quiz_active_students:
            print("ℹ️  No students with stage='quiz_active' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in quiz_active_students:
            try:
                # Simulate quiz responses (in real implementation, this would come from a form submission)
                mock_responses = {
                    "question_1": "Machine learning is a subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed.",
                    "question_2": "Neural networks are computing systems inspired by biological neural networks, consisting of interconnected nodes (neurons) that process information.",
                    "question_3": "Overfitting occurs when a model learns the training data too well, including noise and outliers, leading to poor performance on new, unseen data.",
                    "question_4": "Gradient descent is an optimization algorithm used to minimize the cost function by iteratively adjusting model parameters in the direction of steepest descent.",
                    "question_5": "Cross-validation is a technique used to assess how well a model generalizes to new data by splitting the dataset into multiple folds and training/testing on different combinations."
                }
                
                # Evaluate quiz responses
                evaluation_result = evaluate_quiz_responses(mock_responses)
                
                if evaluation_result["status"] == "success":
                    score = evaluation_result["score"]
                    
                    # Update quiz score in database
                    update_success = update_quiz_score(student["id"], score)
                    
                    if update_success:
                        # Check if student qualifies for video stage (score >= 70)
                        if score >= 70:
                            # Send video request email
                            email_result = send_template("video_request", student["email"])
                            
                            if email_result["status"] in ["sent", "dev_sink"]:
                                # Update stage to "video_requested"
                                stage_update_success = update_stage(student["id"], "video_requested")
                                
                                if stage_update_success:
                                    processed_count += 1
                                    results.append({
                                        "student_id": student["id"],
                                        "email": student["email"],
                                        "status": "success",
                                        "message": "Quiz evaluated, qualified for video stage",
                                        "quiz_score": score,
                                        "email_status": email_result["status"]
                                    })
                                    print(f"✅ Evaluated {student['email']}: Score {score}/100 - Qualified for video stage")
                                else:
                                    results.append({
                                        "student_id": student["id"],
                                        "email": student["email"],
                                        "status": "error",
                                        "message": "Failed to update stage to video_requested"
                                    })
                                    print(f"❌ Failed to update stage for {student['email']}")
                            else:
                                results.append({
                                    "student_id": student["id"],
                                    "email": student["email"],
                                    "status": "error",
                                    "message": f"Video request email failed: {email_result['message']}"
                                })
                                print(f"❌ Video request email failed for {student['email']}: {email_result['message']}")
                        else:
                            # Student didn't qualify, send rejection email
                            email_result = send_template("quiz_rejection", student["email"], score=score)
                            
                            if email_result["status"] in ["sent", "dev_sink"]:
                                # Update stage to "rejected"
                                stage_update_success = update_stage(student["id"], "rejected")
                                
                                if stage_update_success:
                                    processed_count += 1
                                    results.append({
                                        "student_id": student["id"],
                                        "email": student["email"],
                                        "status": "success",
                                        "message": "Quiz evaluated, not qualified",
                                        "quiz_score": score,
                                        "email_status": email_result["status"]
                                    })
                                    print(f"✅ Evaluated {student['email']}: Score {score}/100 - Not qualified")
                                else:
                                    results.append({
                                        "student_id": student["id"],
                                        "email": student["email"],
                                        "status": "error",
                                        "message": "Failed to update stage to rejected"
                                    })
                                    print(f"❌ Failed to update stage for {student['email']}")
                            else:
                                results.append({
                                    "student_id": student["id"],
                                    "email": student["email"],
                                    "status": "error",
                                    "message": f"Rejection email failed: {email_result['message']}"
                                })
                                print(f"❌ Rejection email failed for {student['email']}: {email_result['message']}")
                    else:
                        results.append({
                            "student_id": student["id"],
                            "email": student["email"],
                            "status": "error",
                            "message": "Failed to update quiz score"
                        })
                        print(f"❌ Failed to update quiz score for {student['email']}")
                else:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": f"Quiz evaluation failed: {evaluation_result['message']}"
                    })
                    print(f"❌ Quiz evaluation failed for {student['email']}: {evaluation_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(quiz_active_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_quiz_active": len(quiz_active_students),
            "results": results
        }


