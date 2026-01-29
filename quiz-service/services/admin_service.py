from models.db import db
from models.quiz_model import Quiz
from middlewares.error_handler import AppError

def list_pending() -> list[dict]:
    items = Quiz.query.filter_by(status="PENDING").all()
    return [{"_id": q.id, "title": q.title, "duration": q.duration, "authorId": q.author_id, "status": q.status} for q in items]

def approve_quiz(quiz_id: str) -> dict:
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found", 404)
    q.status = "APPROVED"
    q.reject_reason = None
    db.session.commit()
    return {"_id": q.id, "status": q.status}

def reject_quiz(quiz_id: str, reason: str) -> dict:
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found", 404)
    q.status = "REJECTED"
    q.reject_reason = reason
    db.session.commit()
    return {"_id": q.id, "status": q.status, "rejectReason": q.reject_reason}
