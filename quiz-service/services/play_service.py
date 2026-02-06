import json
import time
from datetime import datetime

from models.db import db
from models.quiz_model import Quiz
from models.question_model import Question
from models.attempt_model import Attempt
from middlewares.error_handler import AppError
from services.server_callback_service import notify_server_result  # ✅ import

GRADING_SLEEP = 5  # možeš i iz .env ako hoćeš


def start_attempt(user_id: int, quiz_id: str):
    q = Quiz.query.filter_by(id=quiz_id, status="APPROVED").first()
    if not q:
        raise AppError("Quiz not found or not approved.", 404)

    a = Attempt(
        quiz_id=quiz_id,
        user_id=int(user_id),
        status="STARTED",
        started_at=datetime.utcnow(),
    )
    db.session.add(a)
    db.session.commit()

    return {"attemptId": a.id}


def grade_attempt(attempt: Attempt, answers: list):
    # answers: [{questionIndex, chosen:[idx]}]
    questions = Question.query.filter_by(quiz_id=attempt.quiz_id).all()

    score = 0
    for a in answers:
        qi = int(a["questionIndex"])
        chosen = a.get("chosen", [])
        if qi < 0 or qi >= len(questions):
            continue

        q = questions[qi]
        correct = json.loads(q.correct_indexes_json)

        # tačno ako je skup isti
        if sorted([int(x) for x in chosen]) == sorted([int(x) for x in correct]):
            score += int(q.points)

    return score


def submit_attempt(user_id: int, quiz_id: str, attempt_id: str, answers: list, bearer: str):
    a = Attempt.query.filter_by(id=attempt_id, quiz_id=quiz_id, user_id=int(user_id)).first()
    if not a:
        raise AppError("Attempt not found.", 404)

    if a.status in ["PROCESSING", "DONE"]:
        raise AppError("Attempt already submitted.", 400)

    a.status = "PROCESSING"
    a.submitted_at = datetime.utcnow()
    a.answers_json = json.dumps(answers)
    db.session.commit()

    # ⚠️ trenutno je blokirajuće (to ćemo kasnije pretvoriti u async/proces)
    time.sleep(GRADING_SLEEP)

    score = grade_attempt(a, answers)

    elapsed = None
    if a.started_at and a.submitted_at:
        elapsed = int((a.submitted_at - a.started_at).total_seconds())

    a.score = score
    a.elapsed_seconds = elapsed
    a.status = "DONE"
    db.session.commit()

    # ✅ pošalji serveru rezultat da server pošalje mail igraču (spec)
    q = Quiz.query.filter_by(id=quiz_id).first()
    notify_server_result(
        bearer=bearer,
        payload={
            "userId": int(user_id),
            "quizId": quiz_id,
            "quizTitle": (q.title if q else "Kviz"),
            "score": score,
            "elapsedSeconds": elapsed,
        },
    )

    return {"attemptId": a.id, "status": "DONE", "score": score, "elapsedSeconds": elapsed}


def leaderboard(quiz_id: str):
    rows = (
        Attempt.query
        .filter_by(quiz_id=quiz_id, status="DONE")
        .order_by(Attempt.score.desc(), Attempt.elapsed_seconds.asc())
        .limit(50)
        .all()
    )

    items = []
    for r in rows:
        items.append({
            "attemptId": r.id,
            "userId": r.user_id,
            "points": r.score or 0,
            "timeSpent": r.elapsed_seconds,
        })

    return {"items": items}
