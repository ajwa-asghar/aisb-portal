# AI Skill Bridge

AI Skill Bridge is an admin-only system designed to select top AI-talented students up to the interview stage. The system uses CrewAI for multi-agent orchestration and OpenAI API for all LLM tasks.

## Project Structure

The project consists of two main components:

1. **Backend**: A FastAPI application with CrewAI agents for handling the student selection pipeline
2. **Frontend**: A React dashboard for managing the selection process

## Features

- Multi-agent orchestration using CrewAI
- Student application processing
- Quiz generation and evaluation
- Video submission and transcription
- Candidate scoring and selection
- Admin dashboard for monitoring and control

## Backend Setup

1. Create a virtual environment:
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -e .
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Run the server:
   ```bash
   uvicorn app.main:app --reload
   ```

## Frontend Setup

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## API Endpoints

- `GET /health`: Health check endpoint
- `POST /admin/run-demo`: Reset demo database with test students
- `POST /admin/run-application-agent`: Run the application agent
- `POST /admin/run-quiz-generator-agent`: Run the quiz generator agent
- `POST /admin/run-quiz-evaluator-agent`: Run the quiz evaluator agent
- `POST /admin/run-video-submission-agent`: Run the video submission agent
- `POST /admin/run-transcriber-agent`: Run the transcriber agent
- `POST /admin/run-video-scoring-agent`: Run the video scoring agent
- `POST /admin/run-final-notification-agent`: Run the final notification agent
- `POST /admin/run-full-workflow`: Run the entire workflow sequentially
- `POST /admin/run-crewai-workflow`: Run the workflow using CrewAI orchestration

## Technology Stack

### Backend
- Python
- FastAPI
- SQLAlchemy
- CrewAI
- OpenAI API
- SQLite (for development)

### Frontend
- React
- Material UI
- Recharts
- Axios
- React Router

## License

This project is proprietary and confidential.