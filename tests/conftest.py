"""
AI Skill Bridge - Test Configuration
"""
import pytest
import os
import sys
from pathlib import Path

# Add project root to path
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

# Set test environment
os.environ["DEMO_MODE"] = "True"
os.environ["DATABASE_URL"] = "sqlite:///./test.db"

@pytest.fixture
def test_db():
    """Create test database"""
    from app.core.database import SessionLocal, init_db
    init_db()
    db = SessionLocal()
    yield db
    db.close()

@pytest.fixture
def demo_runner():
    """Create demo runner instance"""
    from app.demo.runner import DemoRunner
    return DemoRunner()


