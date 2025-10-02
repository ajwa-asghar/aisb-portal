"""
AI Skill Bridge - Video Submission Agent
"""
from app.tools.drive_tool import create_upload_link
from app.tools.db_tool import get_students_by_stage, update_stage, update_video_url
from app.tools.email_tool import send_template
import uuid

class VideoSubmissionAgent:
    """Agent responsible for creating secure video upload links for students"""
    
    def __init__(self):
        self.name = "Video Submission Agent"
        self.description = "Creates secure video upload links and manages video submissions"
    
    def run(self):
        """Run the video submission agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="video_requested"
        video_requested_students = get_students_by_stage("video_requested")
        
        if not video_requested_students:
            print("ℹ️  No students with stage='video_requested' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in video_requested_students:
            try:
                # Create secure upload link
                upload_result = create_upload_link(student["id"], student["email"])
                
                if upload_result["status"] == "success":
                    upload_url = upload_result["upload_url"]
                    
                    # Send video submission email with upload link
                    email_result = send_template(
                        "video_submission", 
                        student["email"],
                        upload_url=upload_url,
                        student_id=student["id"]
                    )
                    
                    if email_result["status"] in ["sent", "dev_sink"]:
                        # Update stage to "video_pending"
                        update_success = update_stage(student["id"], "video_pending")
                        
                        if update_success:
                            processed_count += 1
                            results.append({
                                "student_id": student["id"],
                                "email": student["email"],
                                "status": "success",
                                "message": "Video upload link created and sent",
                                "upload_url": upload_url,
                                "email_status": email_result["status"]
                            })
                            print(f"✅ Created upload link for {student['email']}: {upload_url}")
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
                        "message": f"Upload link creation failed: {upload_result['message']}"
                    })
                    print(f"❌ Upload link creation failed for {student['email']}: {upload_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(video_requested_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_video_requested": len(video_requested_students),
            "results": results
        }
    
    def process_video_submission(self, student_id: str, video_url: str):
        """Process a completed video submission"""
        try:
            # Update video URL in database
            update_success = update_video_url(student_id, video_url)
            
            if update_success:
                # Update stage to "video_submitted"
                stage_update_success = update_stage(student_id, "video_submitted")
                
                if stage_update_success:
                    print(f"✅ Video submission processed for student {student_id}")
                    return {
                        "status": "success",
                        "message": "Video submission processed successfully"
                    }
                else:
                    return {
                        "status": "error",
                        "message": "Failed to update stage to video_submitted"
                    }
            else:
                return {
                    "status": "error",
                    "message": "Failed to update video URL"
                }
        except Exception as e:
            return {
                "status": "error",
                "message": f"Exception processing video submission: {str(e)}"
            }


