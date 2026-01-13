from flask import Blueprint


def build_admin_routes(admin_controller, require_auth, require_role):
    bp = Blueprint("admin", __name__)
    bp.get("/users")(require_auth(require_role("ADMIN")(admin_controller.list_users)))
    bp.put("/users/<int:user_id>/role")(require_auth(require_role("ADMIN")(admin_controller.change_role)))
    bp.delete("/users/<int:user_id>")(require_auth(require_role("ADMIN")(admin_controller.delete_user)))
    return bp
