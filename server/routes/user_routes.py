from flask import Blueprint


def build_user_routes(user_controller, require_auth):
    bp = Blueprint("users", __name__)
    bp.get("/me")(require_auth(user_controller.me))
    bp.put("/me")(require_auth(user_controller.update_me))
    return bp
