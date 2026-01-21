from flask import request, g
from utils.validators import validate_submit_payload
from services.play_service import start_attempt, submit_attempt
from services.leaderboard_service import get_leaderboard
from services.quiz_service import get_quiz_safe_for_play

def start(quiz_id: str):
    attempt = start_attempt(quiz_id, g.user_id)
    quiz = get_quiz_safe_for_play(quiz_id)
    return {"attemptId": attempt["attemptId"], "quiz": quiz}

def submit(quiz_id: str):
    data = request.json or {}
    validate_submit_payload(data)
    return submit_attempt(
        quiz_id=quiz_id,
        attempt_id=data["attemptId"],
        user_id=g.user_id,
        answers=data["answers"],
        bearer=g.bearer
    )

def leaderboard(quiz_id: str):
    return {"items": get_leaderboard(quiz_id)}
