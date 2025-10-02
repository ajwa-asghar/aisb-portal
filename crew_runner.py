"""
AI Skill Bridge - Crew Runner
"""
from app.tools.db_tool import reset_demo_db, list_students
from app.agents.application_agent import ApplicationAgent

def run_demo():
    """Run demo that resets DB and prints demo students"""
    print("🚀 Starting AI Skill Bridge Demo...")
    
    # Reset demo database
    print("📝 Resetting demo database...")
    reset_demo_db()
    
    # List students
    print("👥 Demo students:")
    students = list_students()
    for student in students:
        print(f"  - {student['name']} ({student['email']}) - Stage: {student['stage']}")
    
    print("✅ Demo completed successfully!")
    return students

def run_application_agent_demo():
    """Run Application Agent demo"""
    print("🤖 Running Application Agent Demo...")
    
    # Reset demo data first
    reset_demo_db()
    
    # Run Application Agent
    agent = ApplicationAgent()
    result = agent.run()
    
    print(f"📊 Results: {result['processed_count']}/{result['total_applied']} students processed")
    
    # Show updated students
    print("👥 Updated students:")
    students = list_students()
    for student in students:
        print(f"  - {student['name']} ({student['email']}) - Stage: {student['stage']}")
    
    return result

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "application-agent":
        run_application_agent_demo()
    else:
        run_demo()
