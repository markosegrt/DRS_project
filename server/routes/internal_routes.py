from flask import Blueprint

def build_internal_routes(internal_controller, require_auth):
    bp = Blueprint("internal", __name__)
    bp.post("/quiz-result")(require_auth(internal_controller.quiz_result))
    return bp
