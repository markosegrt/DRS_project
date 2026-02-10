import json
import time
from datetime import datetime, timedelta
from multiprocessing import Process

from models.db import db
from models.quiz_model import Quiz
from models.question_model import Question
from models.attempt_model import Attempt
from middlewares.error_handler import AppError
from services.server_callback_service import notify_server_result  #  import
from services.quiz_service import invalidate_leaderboard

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

    def norm_int_list(v):
        if not isinstance(v, list):
            return []
        out = []
        for x in v:
            try:
                out.append(int(x))
            except:
                pass
        return sorted(set(out))

    score = 0
    for a in (answers or []):
        try:
            qi = int(a.get("questionIndex"))
        except:
            continue

        chosen = norm_int_list(a.get("chosen") or [])

        if qi < 0 or qi >= len(questions):
            continue

        q = questions[qi]
        try:
            correct = norm_int_list(json.loads(q.correct_indexes_json or "[]"))
        except:
            correct = []

        # tačno ako je skup isti (više tačnih podržano)
        if set(chosen) == set(correct):
            score += int(q.points or 0)

    return score


def _grade_in_background(attempt_id: str, bearer: str):
    # Lazy import da izbegne circular import
    from app import create_app

    app = create_app()
    with app.app_context():
        a = Attempt.query.filter_by(id=attempt_id).first()
        if not a:
            return

        # učitaj answers iz baze (ne iz request-a)
        answers = json.loads(a.answers_json or "[]")

        # simulacija duže obrade
        time.sleep(GRADING_SLEEP)

        score = grade_attempt(a, answers)

        elapsed = None
        if a.started_at and a.submitted_at:
            elapsed = int((a.submitted_at - a.started_at).total_seconds())

        a.score = score
        a.elapsed_seconds = elapsed
        a.status = "DONE"
        db.session.commit()

        invalidate_leaderboard(a.quiz_id)

        # callback serveru da on pošalje mail igraču
        q = Quiz.query.filter_by(id=a.quiz_id).first()
        notify_server_result(
            bearer=bearer,
            payload={
                "userId": int(a.user_id),
                "quizId": a.quiz_id,
                "quizTitle": (q.title if q else "Kviz"),
                "score": score,
                "elapsedSeconds": elapsed,
            },
        )


def submit_attempt(user_id: int, quiz_id: str, attempt_id: str, answers: list, bearer: str):
    a = Attempt.query.filter_by(id=attempt_id, quiz_id=quiz_id, user_id=int(user_id)).first()
    if not a:
        raise AppError("Attempt not found.", 404)

    if a.status in ["PROCESSING", "DONE"]:
        raise AppError("Attempt already submitted.", 400)

    #  ENFORCE TRAJANJE NA BACKENDU (CAP elapsed na quiz.duration)
    qz = Quiz.query.filter_by(id=quiz_id, status="APPROVED").first()
    if not qz:
        raise AppError("Quiz not found or not approved.", 404)

    now = datetime.utcnow()
    a.submitted_at = now

    if a.started_at:
        try:
            duration = int(qz.duration or 0)
        except:
            duration = 0

        elapsed_real = int((now - a.started_at).total_seconds())

        # Ako je prekoračeno, “seci” submitted_at da elapsed bude max duration
        if duration > 0 and elapsed_real > duration:
            a.submitted_at = a.started_at + timedelta(seconds=duration)

    a.status = "PROCESSING"
    a.answers_json = json.dumps(answers)
    db.session.commit()

    # asinhrono: pokreni proces i odmah vrati response
    p = Process(target=_grade_in_background, args=(str(a.id), bearer), daemon=True)
    p.start()

    return {"attemptId": a.id, "status": "PROCESSING"}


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


def get_attempt_status(user_id: int, attempt_id: str):
    a = Attempt.query.filter_by(id=attempt_id, user_id=int(user_id)).first()
    if not a:
        raise AppError("Attempt not found.", 404)

    return {
        "attemptId": a.id,
        "status": a.status,
        "score": a.score,
        "elapsedSeconds": a.elapsed_seconds,
    }
