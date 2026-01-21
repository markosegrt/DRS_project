from services.db_service import get_db
from utils.id_utils import new_id
from utils.time_utils import utcnow
from middlewares.error_handler import AppError

def create_quiz(author_id: int, data: dict) -> dict:
    db = get_db()

    quiz_id = new_id()
    doc = {
        "_id": quiz_id,
        "title": data["title"],
        "duration": data["duration"],
        "questions": data["questions"],  # sadrži correctIndexes, points, options...
        "authorId": author_id,
        "status": "PENDING",
        "rejectReason": None,
        "createdAt": utcnow(),
    }
    db.quizzes.insert_one(doc)
    return doc

def list_approved_quizzes() -> list[dict]:
    db = get_db()
    items = list(db.quizzes.find({"status": "APPROVED"}, {"questions": 0}))
    return items

def get_quiz_safe_for_play(quiz_id: str) -> dict:
    db = get_db()
    quiz = db.quizzes.find_one({"_id": quiz_id, "status": "APPROVED"})
    if not quiz:
        raise AppError("Quiz not found", 404)

    safe_questions = []
    for q in quiz["questions"]:
        safe_questions.append({
            "text": q["text"],
            "options": q["options"],
            "points": q["points"],
        })

    return {
        "_id": quiz["_id"],
        "title": quiz["title"],
        "duration": quiz["duration"],
        "questions": safe_questions
    }
