from services.db_service import get_db
from middlewares.error_handler import AppError

def list_pending() -> list[dict]:
    db = get_db()
    return list(db.quizzes.find({"status": "PENDING"}))

def approve_quiz(quiz_id: str) -> dict:
    db = get_db()
    res = db.quizzes.update_one({"_id": quiz_id}, {"$set": {"status": "APPROVED", "rejectReason": None}})
    if res.matched_count == 0:
        raise AppError("Quiz not found", 404)
    return db.quizzes.find_one({"_id": quiz_id})

def reject_quiz(quiz_id: str, reason: str) -> dict:
    db = get_db()
    res = db.quizzes.update_one({"_id": quiz_id}, {"$set": {"status": "REJECTED", "rejectReason": reason}})
    if res.matched_count == 0:
        raise AppError("Quiz not found", 404)
    return db.quizzes.find_one({"_id": quiz_id})
