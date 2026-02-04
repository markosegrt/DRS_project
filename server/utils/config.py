import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
    DB_URL = os.getenv("DB_URL")

    JWT_ISSUER = os.getenv("JWT_ISSUER", "quiz-platform")
    JWT_AUDIENCE = os.getenv("JWT_AUDIENCE", "quiz-platform-clients")
    JWT_ACCESS_MINUTES = int(os.getenv("JWT_ACCESS_MINUTES", "60"))

    MAX_FAILED_LOGINS = int(os.getenv("MAX_FAILED_LOGINS", "3"))
    LOCKOUT_SECONDS = int(os.getenv("LOCKOUT_SECONDS", "60"))

    QUIZ_SERVICE_URL = os.getenv("QUIZ_SERVICE_URL", "http://127.0.0.1:5001")

    MAIL_MODE = os.getenv("MAIL_MODE", "console")
    MAIL_FROM = os.getenv("MAIL_FROM", "no-reply@quiz.local")

        # SMTP settings (used when MAIL_MODE=smtp)
    SMTP_HOST = os.getenv("SMTP_HOST", "")
    SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
    SMTP_USER = os.getenv("SMTP_USER", "")
    SMTP_PASS = os.getenv("SMTP_PASS", "")
    SMTP_TLS = os.getenv("SMTP_TLS", "1") == "1"  # STARTTLS
    SMTP_SSL = os.getenv("SMTP_SSL", "0") == "1"  # SMTPS (usually 465)


    if not DB_URL:
        raise RuntimeError("DB_URL is missing. Put it in server/.env")
