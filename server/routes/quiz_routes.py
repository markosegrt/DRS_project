from flask import Blueprint


def build_quiz_routes(quiz_controller, require_auth, require_role):
    bp = Blueprint("quizzes", __name__)
    bp.post("")(require_auth(require_role("MODERATOR", "ADMIN")(quiz_controller.create_quiz)))
    bp.post("/<quiz_id>/approve")(require_auth(require_role("ADMIN")(quiz_controller.approve_quiz)))
    bp.post("/<quiz_id>/reject")(require_auth(require_role("ADMIN")(quiz_controller.reject_quiz)))
    return bp
