from services.db_service import get_db
from utils.id_utils import new_id
from utils.time_utils import utcnow
from middlewares.error_handler import AppError
from services.processing_service import start_processing

def start_attempt(quiz_id: str, user_id: int) -> dict:
    db = get_db()
    quiz = db.quizzes.find_one({"_id": quiz_id, "status": "APPROVED"})
    if not quiz:
        raise AppError("Quiz not found", 404)

    attempt_id = new_id()
    db.attempts.insert_one({
        "_id": attempt_id,
        "quizId": quiz_id,
        "userId": user_id,
        "startedAt": utcnow(),
        "submittedAt": None,
        "elapsedSeconds": None,
        "score": None,
        "status": "STARTED",
        "answers": None
    })

    return {"attemptId": attempt_id}

def submit_attempt(quiz_id: str, attempt_id: str, user_id: int, answers: list, bearer: str) -> dict:
    db = get_db()
    attempt = db.attempts.find_one({"_id": attempt_id, "quizId": quiz_id, "userId": user_id})
    if not attempt:
        raise AppError("Attempt not found", 404)

    db.attempts.update_one({"_id": attempt_id}, {"$set": {
        "submittedAt": utcnow(),
        "status": "PROCESSING",
        "answers": answers
    }})

    start_processing(quiz_id, attempt_id, bearer)
    return {"status": "PROCESSING", "attemptId": attempt_id}
