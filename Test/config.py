import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env"))

class Config:
    # Target application URLs
    FRONTEND_URL = os.getenv("TEST_FRONTEND_URL", "https://my-gamehub.com")
    BACKEND_URL = os.getenv("TEST_BACKEND_URL", "https://api.my-gamehub.com")

    # Local fallback endpoints if testing against local dev server
    LOCAL_FRONTEND_URL = "http://localhost:5173"
    LOCAL_BACKEND_URL = "http://localhost:8080"

    # Browser execution settings: default to headless background mode (no visible Chrome window)
    BROWSER = os.getenv("BROWSER", "chrome").lower()
    HEADLESS = os.getenv("HEADLESS", "false").lower() in ("true", "1", "yes")
    IMPLICIT_WAIT = int(os.getenv("IMPLICIT_WAIT", "0"))
    EXPLICIT_WAIT = int(os.getenv("EXPLICIT_WAIT", "15"))
    # Human-readable pacing delay (seconds) between UI actions; set 0 for max speed
    SLOW_MO = float(os.getenv("SLOW_MO", "0.35"))

    # Test Data Defaults
    TEST_USER_PREFIX = "qa_gamer_"
    DEFAULT_PASSWORD = "GameHub2026!Secure"

    # Pre-existing verified account for auth-dependent tests
    # Loaded from Test/.env or environment variables
    TEST_EMAIL = os.getenv("TEST_EMAIL", "")
    TEST_PASSWORD = os.getenv("TEST_PASSWORD", "")
