from flask import request, g
from utils.validators import validate_submit_payload
from services.play_service import start_attempt, submit_attempt, leaderboard

def start(quiz_id: str):
    attempt = start_attempt(user_id=g.user_id, quiz_id=quiz_id)
    return attempt  # {"attemptId": ...}

def submit(quiz_id: str):
    data = request.json or {}
    validate_submit_payload(data)

    return submit_attempt(
        user_id=g.user_id,
        quiz_id=quiz_id,
        attempt_id=data["attemptId"],
        answers=data["answers"],
    )

def leaderboard_route(quiz_id: str):
    return leaderboard(quiz_id)
