from flask import Blueprint
from middlewares.auth_middleware import require_auth
from middlewares.role_middleware import require_roles
from controllers import quiz_controller

quiz_bp = Blueprint("quiz_bp", __name__)

@quiz_bp.post("/quizzes")
@require_auth
@require_roles("MODERATOR", "ADMIN")
def create_quiz():
    return quiz_controller.create()

@quiz_bp.get("/quizzes")
@require_auth
def list_quizzes():
    return quiz_controller.list_approved()

@quiz_bp.get("/quizzes/mine")
@require_auth
@require_roles("MODERATOR")
def my_quizzes():
    return quiz_controller.mine()

@quiz_bp.get("/quizzes/<quiz_id>")
@require_auth
def get_quiz(quiz_id):
    return quiz_controller.get_for_play(quiz_id)

# UPDATE (full replace)
@quiz_bp.put("/quizzes/<quiz_id>")
@require_auth
@require_roles("MODERATOR", "ADMIN")
def update_quiz(quiz_id):
    return quiz_controller.update(quiz_id)
    
#DELETE
@quiz_bp.delete("/quizzes/<quiz_id>")
@require_auth
@require_roles("MODERATOR", "ADMIN")
def delete_quiz(quiz_id):
    return quiz_controller.delete(quiz_id)