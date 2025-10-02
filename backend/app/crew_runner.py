"""
AI Skill Bridge - Crew Runner (Demo Mode)
"""
from app.tools.db_tool import reset_demo_db, list_all_students
from app.tools.email_tool import send_template
from app.tools.openai_tool import generate_quiz_questions
from app.tools.drive_tool import create_upload_link

def run_demo():
    """Run demo flow without external API calls"""
    print("🚀 Starting AI Skill Bridge Demo...")
    
    # Reset demo database
    print("📝 Resetting demo database...")
    reset_demo_db()
    
    # List students
    print("👥 Demo students:")
    students = list_all_students()
    for student in students:
        print(f"  - {student['name']} ({student['email']}) - Stage: {student['stage']}")
    
    # Test email tool
    print("\n📧 Testing email tool...")
    result = send_template("quiz_invite", "test@example.com", student_name="Test Student")
    print(f"  Email result: {result['status']}")
    
    # Test OpenAI tool
    print("\n🤖 Testing OpenAI tool...")
    quiz_result = generate_quiz_questions("AI fundamentals", 5)
    print(f"  Quiz generation: {quiz_result['status']}")
    if quiz_result['status'] == 'demo':
        print(f"  Generated {len(quiz_result['questions'])} mock questions")
    
    # Test drive tool
    print("\n💾 Testing drive tool...")
    upload_result = create_upload_link("test-student-id", "video.mp4")
    print(f"  Upload link: {upload_result['status']}")
    
    print("\n✅ Demo completed successfully!")
    return students

if __name__ == "__main__":
    run_demo()


