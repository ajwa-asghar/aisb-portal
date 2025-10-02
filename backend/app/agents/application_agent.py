"""
AI Skill Bridge - Application Agent
"""
from app.tools.db_tool import get_students_by_stage, update_stage
from app.tools.email_tool import send_template

class ApplicationAgent:
    """Agent responsible for processing new applicants and sending quiz invites"""
    
    def __init__(self):
        self.name = "Application Agent"
        self.description = "Processes new applicants and sends quiz invitation emails"
    
    def run(self):
        """Run the application agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="applied"
        applied_students = get_students_by_stage("applied")
        
        if not applied_students:
            print("ℹ️  No students with stage='applied' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in applied_students:
            try:
                # Send quiz invite email
                email_result = send_template("quiz_invite", student["email"])
                
                if email_result["status"] in ["sent", "dev_sink"]:
                    # Update stage to "quiz_sent"
                    update_success = update_stage(student["id"], "quiz_sent")
                    
                    if update_success:
                        processed_count += 1
                        results.append({
                            "student_id": student["id"],
                            "email": student["email"],
                            "status": "success",
                            "message": "Quiz invite sent and stage updated",
                            "email_status": email_result["status"]
                        })
                        print(f"✅ Sent quiz invite to {student['email']} (status: {email_result['status']})")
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
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(applied_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_applied": len(applied_students),
            "results": results
        }


