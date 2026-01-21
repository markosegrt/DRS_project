import os
import time
from threading import Thread
from services.db_service import get_db
from services.grading_service import grade
from services.server_callback_service import notify_server_result

def _worker(quiz_id: str, attempt_id: str, bearer: str):
    sleep_s = int(os.getenv("GRADING_SLEEP", "5"))
    time.sleep(sleep_s)

    db = get_db()
    quiz = db.quizzes.find_one({"_id": quiz_id})
    attempt = db.attempts.find_one({"_id": attempt_id})
    if not quiz or not attempt:
        return

    score, elapsed = grade(quiz, attempt)

    db.attempts.update_one({"_id": attempt_id}, {"$set": {
        "score": score,
        "elapsedSeconds": elapsed,
        "status": "DONE"
    }})

    notify_server_result(bearer, {
        "quizId": quiz_id,
        "attemptId": attempt_id,
        "title": quiz.get("title"),
        "score": score,
        "elapsedSeconds": elapsed
    })

def start_processing(quiz_id: str, attempt_id: str, bearer: str):
    t = Thread(target=_worker, args=(quiz_id, attempt_id, bearer), daemon=True)
    t.start()
