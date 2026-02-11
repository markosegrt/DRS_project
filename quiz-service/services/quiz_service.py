import json
from datetime import datetime
from models.db import db
from models.quiz_model import Quiz
from models.question_model import Question
from middlewares.error_handler import AppError
from models.attempt_model import Attempt
from infrastructure.cache import redis_client


def quiz_to_dict(q: Quiz):
    return {
        "id": q.id,
        "title": q.title,
        "duration": q.duration,
        "authorId": q.author_id,
        "status": q.status,
        "rejectReason": q.reject_reason,
        "createdAt": q.created_at.isoformat() if q.created_at else None,
        "questionsCount": len(q.questions) if q.questions else 0,
        "questions": [
            {
                "text": qq.text,
                "options": json.loads(qq.options_json),
                "points": qq.points,
                "correctIndexes": json.loads(qq.correct_indexes_json),
            }
            for qq in q.questions
        ],
    }


def create_quiz(author_id: int, payload: dict):
    q = Quiz(
        title=payload["title"],
        duration=int(payload["duration"]),
        author_id=int(author_id),
        status="PENDING",
        created_at=datetime.utcnow(),
    )
    db.session.add(q)
    db.session.flush()  # ovde dobijes q.id (uuid)

    for it in payload["questions"]:
        qq = Question(
            quiz_id=q.id,  #  sad postoji
            text=it["text"],
            options_json=json.dumps(it["options"]),
            correct_indexes_json=json.dumps(it.get("correctIndexes") or it.get("correct_indexes") or []),
            points=int(it["points"]),
        )
        db.session.add(qq)

    db.session.commit()
    db.session.refresh(q)
    return quiz_to_dict(q)



def list_approved_quizzes():
    qs = Quiz.query.filter_by(status="APPROVED").order_by(Quiz.created_at.desc()).all()
    return [quiz_to_dict(x) for x in qs]


def get_quiz_safe_for_play(quiz_id: str):
    # UKLONJEN status="APPROVED" kako bi Admin mogao da učita PENDING kvizove za pregled
    q = Quiz.query.filter_by(id=quiz_id).first()
    
    if not q:
        raise AppError("Kviz nije pronađen.", 404)

    # Vraćamo punu strukturu uključujući correctIndexes jer admin ovo koristi za PREVIEW
    return {
        "id": q.id,
        "title": q.title,
        "duration": q.duration,
        "status": q.status,
        "questions": [
            {
                "text": qq.text, 
                "options": json.loads(qq.options_json), 
                "points": qq.points,
                "correctIndexes": json.loads(qq.correct_indexes_json)  # Admin ovo želi da vidi
            }
            for qq in q.questions
        ],
    }


def list_pending_quizzes():
    qs = Quiz.query.filter_by(status="PENDING").order_by(Quiz.created_at.desc()).all()
    return [quiz_to_dict(x) for x in qs]


def approve_quiz(quiz_id: str):
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found.", 404)
    q.status = "APPROVED"
    q.reject_reason = None
    db.session.commit()
    return quiz_to_dict(q)


def reject_quiz(quiz_id: str, reason: str):
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found.", 404)
    q.status = "REJECTED"
    q.reject_reason = reason
    db.session.commit()
    return quiz_to_dict(q)
def update_quiz(actor_user_id: int, actor_role: str, quiz_id: str, payload: dict):
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found.", 404)

    # MODERATOR može samo svoje
    if actor_role == "MODERATOR" and int(q.author_id) != int(actor_user_id):
        raise AppError("Forbidden (not your quiz).", 403)

    # Zamena sadržaja + vrati na PENDING (admin mora opet approve)
    q.title = payload["title"]
    q.duration = int(payload["duration"])
    q.status = "PENDING"
    q.reject_reason = None

    # obriši stara pitanja i ubaci nova
    Question.query.filter_by(quiz_id=q.id).delete()

    for it in payload["questions"]:
        qq = Question(
            quiz_id=q.id,
            text=it["text"],
            options_json=json.dumps(it["options"]),
            correct_indexes_json=json.dumps(it.get("correctIndexes") or it.get("correct_indexes") or []),
            points=int(it["points"]),
        )
        db.session.add(qq)

    db.session.commit()
    db.session.refresh(q)

    invalidate_leaderboard(quiz_id)

    return quiz_to_dict(q)


def delete_quiz(actor_user_id: int, actor_role: str, quiz_id: str):
    q = Quiz.query.filter_by(id=quiz_id).first()
    if not q:
        raise AppError("Quiz not found.", 404)

    if actor_role == "MODERATOR" and int(q.author_id) != int(actor_user_id):
        raise AppError("Forbidden (not your quiz).", 403)

    # obriši pitanja + attempts (ako želiš strogo)
    Question.query.filter_by(quiz_id=q.id).delete()
    Attempt.query.filter_by(quiz_id=q.id).delete()

    db.session.delete(q)
    db.session.commit()

    invalidate_leaderboard(quiz_id)

    return {"message": "Deleted.", "id": quiz_id}

def invalidate_leaderboard(quiz_id: str):
    try:
        # Brišemo ključ koji Server koristi za keširanje rang liste
        redis_client.delete(f"leaderboard:{quiz_id}")
        print(f"--- REDIS (Quiz-Service): Invalidiran Leaderboard za kviz {quiz_id} ---")
    except Exception as e:
        print(f"--- REDIS INVALIDATION ERROR: {e} ---")

def list_my_quizzes(author_id: int, status: str = None):
    q = Quiz.query.filter_by(author_id=int(author_id))
    if status:
        q = q.filter_by(status=status)
    qs = q.order_by(Quiz.created_at.desc()).all()
    return [quiz_to_dict(x) for x in qs]

