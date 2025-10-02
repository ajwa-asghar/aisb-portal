"""
AI Skill Bridge - Final Notification Agent
"""
from app.tools.email_tool import send_template
from app.tools.db_tool import get_students_by_stage, update_stage, list_all_students
import json

class FinalNotificationAgent:
    """Agent responsible for sending final interview invitations and rejection notifications"""
    
    def __init__(self):
        self.name = "Final Notification Agent"
        self.description = "Sends final interview invitations and rejection notifications"
    
    def run(self):
        """Run the final notification agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="qualified"
        qualified_students = get_students_by_stage("qualified")
        
        if not qualified_students:
            print("ℹ️  No students with stage='qualified' found")
            return {
                "status": "success",
                "message": "No qualified students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in qualified_students:
            try:
                # Send interview invitation email
                email_result = send_template(
                    "interview_invite", 
                    student["email"],
                    student_name=student["name"],
                    quiz_score=student.get("score_quiz", 0),
                    video_score=student.get("score_video", 0)
                )
                
                if email_result["status"] in ["sent", "dev_sink"]:
                    # Update stage to "interview_scheduled"
                    update_success = update_stage(student["id"], "interview_scheduled")
                    
                    if update_success:
                        processed_count += 1
                        results.append({
                            "student_id": student["id"],
                            "email": student["email"],
                            "status": "success",
                            "message": "Interview invitation sent",
                            "quiz_score": student.get("score_quiz", 0),
                            "video_score": student.get("score_video", 0),
                            "email_status": email_result["status"]
                        })
                        print(f"✅ Sent interview invitation to {student['email']}")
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
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(qualified_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_qualified": len(qualified_students),
            "results": results
        }
    
    def send_rejection_notifications(self):
        """Send rejection notifications to students who didn't qualify"""
        print(f"🤖 Running {self.name} - Rejection Notifications...")
        
        # Get students with stage="rejected"
        rejected_students = get_students_by_stage("rejected")
        
        if not rejected_students:
            print("ℹ️  No students with stage='rejected' found")
            return {
                "status": "success",
                "message": "No rejected students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in rejected_students:
            try:
                # Send rejection notification email
                email_result = send_template(
                    "final_rejection", 
                    student["email"],
                    student_name=student["name"],
                    quiz_score=student.get("score_quiz", 0),
                    video_score=student.get("score_video", 0)
                )
                
                if email_result["status"] in ["sent", "dev_sink"]:
                    processed_count += 1
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "success",
                        "message": "Rejection notification sent",
                        "quiz_score": student.get("score_quiz", 0),
                        "video_score": student.get("score_video", 0),
                        "email_status": email_result["status"]
                    })
                    print(f"✅ Sent rejection notification to {student['email']}")
                else:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": f"Email failed: {email_result['message']}"
                    })
                    print(f"❌ Email failed for {student['email']}: {email_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 Rejection notifications completed. Processed {processed_count}/{len(rejected_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_rejected": len(rejected_students),
            "results": results
        }
    
    def get_final_summary(self):
        """Get final summary of all students and their status"""
        all_students = list_all_students()
        
        summary = {
            "total_students": len(all_students),
            "by_stage": {},
            "qualified_count": 0,
            "rejected_count": 0,
            "in_progress_count": 0
        }
        
        for student in all_students:
            stage = student["stage"]
            if stage not in summary["by_stage"]:
                summary["by_stage"][stage] = 0
            summary["by_stage"][stage] += 1
            
            if stage == "interview_scheduled":
                summary["qualified_count"] += 1
            elif stage == "rejected":
                summary["rejected_count"] += 1
            else:
                summary["in_progress_count"] += 1
        
        return summary


