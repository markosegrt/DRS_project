from flask import Blueprint
from middlewares.auth_middleware import require_auth
from controllers import play_controller

play_bp = Blueprint("play_bp", __name__)

@play_bp.post("/play/quizzes/<quiz_id>/start")
@require_auth
def start(quiz_id):
    return play_controller.start(quiz_id)

@play_bp.post("/play/quizzes/<quiz_id>/submit")
@require_auth
def submit(quiz_id):
    return play_controller.submit(quiz_id)

@play_bp.get("/play/quizzes/<quiz_id>/leaderboard")
@require_auth
def leaderboard(quiz_id):
    return play_controller.leaderboard(quiz_id)

@play_bp.get("/play/attempts/<attempt_id>")
@require_auth
def attempt_status(attempt_id):
    return play_controller.attempt_status(attempt_id)


