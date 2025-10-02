"""
AI Skill Bridge - CrewAI Orchestration System
"""
from crewai import Agent, Task, Crew, Process
from app.agents.application_agent import ApplicationAgent
from app.agents.quiz_generator_agent import QuizGeneratorAgent
from app.agents.quiz_evaluator_agent import QuizEvaluatorAgent
from app.agents.video_submission_agent import VideoSubmissionAgent
from app.agents.transcriber_agent import TranscriberAgent
from app.agents.video_scoring_agent import VideoScoringAgent
from app.agents.final_notification_agent import FinalNotificationAgent
from app.tools.db_tool import reset_demo_db, list_all_students
import time

class AISkillBridgeCrew:
    """Main CrewAI orchestration class for the AI Skill Bridge workflow"""
    
    def __init__(self):
        self.agents = {
            "application": ApplicationAgent(),
            "quiz_generator": QuizGeneratorAgent(),
            "quiz_evaluator": QuizEvaluatorAgent(),
            "video_submission": VideoSubmissionAgent(),
            "transcriber": TranscriberAgent(),
            "video_scoring": VideoScoringAgent(),
            "final_notification": FinalNotificationAgent()
        }
        
        # Create CrewAI agents
        self.crew_agents = self._create_crew_agents()
        self.tasks = self._create_tasks()
        self.crew = self._create_crew()
    
    def _create_crew_agents(self):
        """Create CrewAI agents"""
        return [
            Agent(
                role="Application Processor",
                goal="Process new student applications and send quiz invitations",
                backstory="You are responsible for identifying new applicants and initiating the assessment process.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Quiz Generator",
                goal="Generate AI-focused quiz questions and send them to students",
                backstory="You create comprehensive quiz questions to assess students' AI knowledge.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Quiz Evaluator",
                goal="Evaluate quiz responses and determine qualification for next stage",
                backstory="You analyze quiz responses and score students based on their AI knowledge.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Video Submission Manager",
                goal="Create secure upload links for qualified students to submit videos",
                backstory="You manage the video submission process for students who passed the quiz.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Video Transcriber",
                goal="Transcribe submitted videos using AI technology",
                backstory="You convert video submissions into text transcripts for analysis.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Video Scorer",
                goal="Score video transcripts and determine final interview candidates",
                backstory="You evaluate video transcripts for communication skills and AI knowledge.",
                verbose=True,
                allow_delegation=False
            ),
            Agent(
                role="Final Notifier",
                goal="Send final interview invitations and rejection notifications",
                backstory="You communicate final results to students and schedule interviews.",
                verbose=True,
                allow_delegation=False
            )
        ]
    
    def _create_tasks(self):
        """Create CrewAI tasks"""
        return [
            Task(
                description="Process new student applications and send quiz invitations",
                agent=self.crew_agents[0],
                expected_output="List of students who received quiz invitations"
            ),
            Task(
                description="Generate quiz questions and send them to students",
                agent=self.crew_agents[1],
                expected_output="Quiz questions sent to students"
            ),
            Task(
                description="Evaluate quiz responses and determine qualification",
                agent=self.crew_agents[2],
                expected_output="Students qualified for video submission stage"
            ),
            Task(
                description="Create video upload links for qualified students",
                agent=self.crew_agents[3],
                expected_output="Video upload links created and sent"
            ),
            Task(
                description="Transcribe submitted videos",
                agent=self.crew_agents[4],
                expected_output="Video transcripts generated"
            ),
            Task(
                description="Score video transcripts and determine final candidates",
                agent=self.crew_agents[5],
                expected_output="Final interview candidates identified"
            ),
            Task(
                description="Send final notifications and interview invitations",
                agent=self.crew_agents[6],
                expected_output="Final notifications sent to all students"
            )
        ]
    
    def _create_crew(self):
        """Create CrewAI crew"""
        return Crew(
            agents=self.crew_agents,
            tasks=self.tasks,
            process=Process.sequential,
            verbose=True
        )
    
    def run_full_workflow(self):
        """Run the complete AI Skill Bridge workflow"""
        print("🚀 Starting AI Skill Bridge Full Workflow...")
        print("=" * 60)
        
        # Reset demo database
        print("📝 Resetting demo database...")
        reset_demo_db()
        
        # Run individual agents in sequence
        results = {}
        
        # Step 1: Application Agent
        print("\n🤖 Step 1: Application Agent")
        print("-" * 40)
        results["application"] = self.agents["application"].run()
        
        # Step 2: Quiz Generator Agent
        print("\n🤖 Step 2: Quiz Generator Agent")
        print("-" * 40)
        results["quiz_generator"] = self.agents["quiz_generator"].run()
        
        # Step 3: Quiz Evaluator Agent
        print("\n🤖 Step 3: Quiz Evaluator Agent")
        print("-" * 40)
        results["quiz_evaluator"] = self.agents["quiz_evaluator"].run()
        
        # Step 4: Video Submission Agent
        print("\n🤖 Step 4: Video Submission Agent")
        print("-" * 40)
        results["video_submission"] = self.agents["video_submission"].run()
        
        # Step 5: Transcriber Agent
        print("\n🤖 Step 5: Transcriber Agent")
        print("-" * 40)
        results["transcriber"] = self.agents["transcriber"].run()
        
        # Step 6: Video Scoring Agent
        print("\n🤖 Step 6: Video Scoring Agent")
        print("-" * 40)
        results["video_scoring"] = self.agents["video_scoring"].run()
        
        # Step 7: Final Notification Agent
        print("\n🤖 Step 7: Final Notification Agent")
        print("-" * 40)
        results["final_notification"] = self.agents["final_notification"].run()
        
        # Get final summary
        print("\n📊 Final Summary")
        print("-" * 40)
        final_summary = self.agents["final_notification"].get_final_summary()
        
        print(f"Total Students: {final_summary['total_students']}")
        print(f"Qualified for Interview: {final_summary['qualified_count']}")
        print(f"Rejected: {final_summary['rejected_count']}")
        print(f"In Progress: {final_summary['in_progress_count']}")
        
        print("\nStudents by Stage:")
        for stage, count in final_summary["by_stage"].items():
            print(f"  {stage}: {count}")
        
        print("\n🎉 AI Skill Bridge Workflow Completed!")
        print("=" * 60)
        
        return {
            "status": "success",
            "message": "Full workflow completed successfully",
            "results": results,
            "summary": final_summary
        }
    
    def run_crewai_workflow(self):
        """Run workflow using CrewAI orchestration"""
        print("🚀 Starting CrewAI Orchestrated Workflow...")
        print("=" * 60)
        
        # Reset demo database
        print("📝 Resetting demo database...")
        reset_demo_db()
        
        # Run CrewAI workflow
        result = self.crew.kickoff()
        
        print("\n🎉 CrewAI Workflow Completed!")
        print("=" * 60)
        
        return {
            "status": "success",
            "message": "CrewAI workflow completed successfully",
            "result": result
        }
    
    def run_single_agent(self, agent_name: str):
        """Run a single agent"""
        if agent_name not in self.agents:
            return {
                "status": "error",
                "message": f"Agent '{agent_name}' not found"
            }
        
        print(f"🤖 Running {agent_name} agent...")
        result = self.agents[agent_name].run()
        return result


