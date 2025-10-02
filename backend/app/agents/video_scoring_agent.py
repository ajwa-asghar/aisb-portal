"""
AI Skill Bridge - Video Scoring Agent
"""
from app.tools.openai_tool import score_video_transcript
from app.tools.db_tool import get_students_by_stage, update_stage, update_video_score, get_student_transcript
import json

class VideoScoringAgent:
    """Agent responsible for scoring video transcripts and determining final candidates"""
    
    def __init__(self):
        self.name = "Video Scoring Agent"
        self.description = "Scores video transcripts and determines final interview candidates"
    
    def run(self):
        """Run the video scoring agent workflow"""
        print(f"🤖 Running {self.name}...")
        
        # Get students with stage="transcribed"
        transcribed_students = get_students_by_stage("transcribed")
        
        if not transcribed_students:
            print("ℹ️  No students with stage='transcribed' found")
            return {
                "status": "success",
                "message": "No students to process",
                "processed_count": 0
            }
        
        processed_count = 0
        results = []
        
        for student in transcribed_students:
            try:
                # Get transcript from database
                transcript_data = get_student_transcript(student["id"])
                
                if not transcript_data:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": "No transcript found"
                    })
                    print(f"❌ No transcript found for {student['email']}")
                    continue
                
                transcript = transcript_data["transcript"]
                
                # Score video transcript
                scoring_result = score_video_transcript(transcript)
                
                if scoring_result["status"] == "success":
                    video_score = scoring_result["score"]
                    feedback = scoring_result.get("feedback", "")
                    
                    # Update video score in database
                    update_success = update_video_score(student["id"], video_score)
                    
                    if update_success:
                        # Calculate combined score (quiz + video)
                        quiz_score = student.get("score_quiz", 0) or 0
                        combined_score = (quiz_score + video_score) / 2
                        
                        # Determine if student qualifies for interview (combined score >= 75)
                        if combined_score >= 75:
                            # Update stage to "qualified"
                            stage_update_success = update_stage(student["id"], "qualified")
                            
                            if stage_update_success:
                                processed_count += 1
                                results.append({
                                    "student_id": student["id"],
                                    "email": student["email"],
                                    "status": "success",
                                    "message": "Video scored, qualified for interview",
                                    "quiz_score": quiz_score,
                                    "video_score": video_score,
                                    "combined_score": combined_score,
                                    "feedback": feedback
                                })
                                print(f"✅ Scored {student['email']}: Quiz {quiz_score}, Video {video_score}, Combined {combined_score:.1f} - QUALIFIED")
                            else:
                                results.append({
                                    "student_id": student["id"],
                                    "email": student["email"],
                                    "status": "error",
                                    "message": "Failed to update stage to qualified"
                                })
                                print(f"❌ Failed to update stage for {student['email']}")
                        else:
                            # Student didn't qualify, update stage to "rejected"
                            stage_update_success = update_stage(student["id"], "rejected")
                            
                            if stage_update_success:
                                processed_count += 1
                                results.append({
                                    "student_id": student["id"],
                                    "email": student["email"],
                                    "status": "success",
                                    "message": "Video scored, not qualified",
                                    "quiz_score": quiz_score,
                                    "video_score": video_score,
                                    "combined_score": combined_score,
                                    "feedback": feedback
                                })
                                print(f"✅ Scored {student['email']}: Quiz {quiz_score}, Video {video_score}, Combined {combined_score:.1f} - NOT QUALIFIED")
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
                            "message": "Failed to update video score"
                        })
                        print(f"❌ Failed to update video score for {student['email']}")
                else:
                    results.append({
                        "student_id": student["id"],
                        "email": student["email"],
                        "status": "error",
                        "message": f"Video scoring failed: {scoring_result['message']}"
                    })
                    print(f"❌ Video scoring failed for {student['email']}: {scoring_result['message']}")
                    
            except Exception as e:
                results.append({
                    "student_id": student["id"],
                    "email": student["email"],
                    "status": "error",
                    "message": f"Exception: {str(e)}"
                })
                print(f"❌ Exception processing {student['email']}: {str(e)}")
        
        print(f"🎉 {self.name} completed. Processed {processed_count}/{len(transcribed_students)} students")
        
        return {
            "status": "success",
            "message": f"Processed {processed_count} students",
            "processed_count": processed_count,
            "total_transcribed": len(transcribed_students),
            "results": results
        }


