"""
AI Skill Bridge - Transcriber Agent
"""
from app.tools.openai_tool import transcribe_video
from app.tools.db_tool import get_students_by_stage, update_stage, update_transcript
import json

class TranscriberAgent:
    """Agent responsible for transcribing video submissions using OpenAI Whisper"""
    
    def __init__(self):
        self.name = "Transcriber Agent"
        self.description = "Transcribes video submissions using OpenAI Whisper API"
    
    def run(self):
        """Run the transcriber agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="video_submitted"
        video_submitted_students = get_students_by_stage("video_submitted")
        
        if not video_submitted_students:
            print("ℹ️  No students with stage='video_submitted' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in video_submitted_students:
            try:
                # Get video URL from student data (in real implementation, this would be stored in DB)
                video_url = f"https://drive.google.com/file/d/{student['id']}/video.mp4"
                
                # Transcribe video
                transcription_result = transcribe_video(video_url)
                
                if transcription_result["status"] == "success":
                    transcript = transcription_result["transcript"]
                    
                    # Update transcript in database
                    update_success = update_transcript(student["id"], transcript)
                    
                    if update_success:
                        # Update stage to "transcribed"
                        stage_update_success = update_stage(student["id"], "transcribed")
                        
                        if stage_update_success:
                            processed_count += 1
                            results.append({
                                "student_id": student["id"],
                                "email": student["email"],
                                "status": "success",
                                "message": "Video transcribed successfully",
                                "transcript_length": len(transcript),
                                "transcript_preview": transcript[:100] + "..." if len(transcript) > 100 else transcript
                            })
                            print(f"✅ Transcribed video for {student['email']} ({len(transcript)} characters)")
                        else:
                            results.append({
                                "student_id": student["id"],
                                "email": student["email"],
                                "status": "error",
                                "message": "Failed to update stage to transcribed"
                            })
                            print(f"❌ Failed to update stage for {student['email']}")
                    else:
                        results.append({
                            "student_id": student["id"],
                            "email": student["email"],
                            "status": "error",
                            "message": "Failed to update transcript"
                        })
                        print(f"❌ Failed to update transcript for {student['email']}")
                else:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": f"Transcription failed: {transcription_result['message']}"
                    })
                    print(f"❌ Transcription failed for {student['email']}: {transcription_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(video_submitted_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_video_submitted": len(video_submitted_students),
            "results": results
        }


