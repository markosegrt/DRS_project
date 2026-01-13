from flask import Blueprint


def build_auth_routes(auth_controller, require_auth):
    bp = Blueprint("auth", __name__)
    bp.post("/register")(auth_controller.register)
    bp.post("/login")(auth_controller.login)
    bp.post("/logout")(require_auth(auth_controller.logout))
    return bp
