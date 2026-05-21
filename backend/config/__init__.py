import os
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Load .env for local development
if os.path.exists(".env"):
    load_dotenv()

class Settings(BaseSettings):
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GOOGLE_MAPS_API_KEY: str = os.getenv("GOOGLE_MAPS_API_KEY", "")
    FIREBASE_PROJECT_ID: str = os.getenv("FIREBASE_PROJECT_ID", "")
    GCP_PROJECT_ID: str = os.getenv("GCP_PROJECT_ID", "")
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    FIREBASE_SERVICE_ACCOUNT_PATH: str = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "")

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
