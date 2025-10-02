"""
AI Skill Bridge - Core Configuration
"""
import os
from typing import Optional
from pydantic import BaseSettings

class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # OpenAI Configuration
    openai_api_key: Optional[str] = os.getenv("OPENAI_API_KEY")
    openai_model: str = os.getenv("OPENAI_MODEL", "gpt-4")
    
    # Google Sheets Configuration
    google_sheets_credentials_file: str = os.getenv("GOOGLE_SHEETS_CREDENTIALS_FILE", "credentials.json")
    google_sheets_spreadsheet_id: Optional[str] = os.getenv("GOOGLE_SHEETS_SPREADSHEET_ID")
    
    # Email Configuration
    sendgrid_api_key: Optional[str] = os.getenv("SENDGRID_API_KEY")
    from_email: str = os.getenv("FROM_EMAIL", "noreply@aiskillbridge.com")
    
    # Database Configuration
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./ai_skill_bridge.db")
    
    # Application Settings
    debug: bool = os.getenv("DEBUG", "True").lower() == "true"
    demo_mode: bool = os.getenv("DEMO_MODE", "True").lower() == "true"
    
    # File Upload Configuration
    upload_dir: str = os.getenv("UPLOAD_DIR", "./uploads")
    max_file_size_mb: int = int(os.getenv("MAX_FILE_SIZE_MB", "100"))
    
    # Security
    secret_key: str = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
    jwt_secret: str = os.getenv("JWT_SECRET", "your-jwt-secret-change-in-production")
    
    class Config:
        env_file = ".env"

# Global settings instance
settings = Settings()


