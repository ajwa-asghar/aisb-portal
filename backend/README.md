# AI Skill Bridge

An admin-only system to select top AI-talented students up to the interview stage using CrewAI for multi-agent orchestration.

## Setup Instructions

### 1. Create Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies
```bash
cd backend
pip install -e .
```

### 3. Environment Configuration
```bash
cp env.example .env
# Edit .env with your actual values (optional for demo mode)
```

### 4. Gmail OAuth Setup (Optional)
```bash
# Download OAuth2 credentials from Google Cloud Console
# Save as credentials.json in the backend directory
# The system will automatically authenticate on first run
```

### 5. Run Application
```bash
# Start the FastAPI server
uvicorn app.main:app --reload

# Or run directly
python app/main.py
```

### 6. Run Tests
```bash
pytest app/tests/
```

## Demo Usage

### Run Demo via API
```bash
# Start server
uvicorn app.main:app --reload

# In another terminal, run demo
curl -X POST http://localhost:8000/admin/run-demo
```

### Run Demo via Python
```bash
cd backend
python app/crew_runner.py
```

## API Endpoints

- `GET /health` - Health check with student count and implemented steps
- `POST /admin/run-demo` - Reset demo DB and insert 3 students

## Project Structure

```
backend/
├── app/
│   ├── main.py              # FastAPI application
│   ├── crew_runner.py       # Demo runner
│   ├── models/
│   │   ├── database.py      # SQLAlchemy models
│   │   └── schemas.py       # Pydantic schemas
│   ├── tools/
│   │   ├── db_tool.py       # Database operations
│   │   ├── email_tool.py    # Email sending (dev sink)
│   │   ├── openai_tool.py   # OpenAI integration (demo mock)
│   │   ├── drive_tool.py    # Google Drive (mock)
│   │   └── sheets_tool.py   # Google Sheets (stub)
│   └── tests/
│       └── test_demo_pipeline.py
├── docs/
│   └── missing-details.md   # TODO items and missing credentials
├── pyproject.toml          # Dependencies
├── env.example             # Environment template
└── README.md               # This file
```

## Database Schema

- **students**: id (UUID PK), name, email, stage, score_quiz, score_video, status, created_at
- **quizzes**: id (UUID PK), title, questions JSON, created_at
- **quiz_assignments**: id, quiz_id, student_id, assigned_at, token
- **quiz_responses**: id, student_id, quiz_id, answers JSON, raw_score, computed_score, started_at, finished_at
- **videos**: id, student_id, storage_url, uploaded_at, duration_seconds, transcription_text, transcription_confidence, video_score
- **emails_log**: id, to_email, template_id, vars JSON, sent_at, status, dev_sink_flag

## Development Status

✅ **Step 0 Complete**: Scaffold and Demo
- FastAPI application with health check and demo endpoints
- Complete database schema with SQLAlchemy models
- Tool stubs with demo mode implementations
- Demo runner and comprehensive tests
- All tools work in demo mode without external APIs

## Demo Mode

The system includes comprehensive demo mode that:
- Works without OpenAI API key
- Uses deterministic mock outputs
- Logs emails to database with dev_sink_flag=True
- Generates mock quiz questions and scores
- Creates mock upload links
- Seeds database with 3 test students including ajwaasghar22@gmail.com
