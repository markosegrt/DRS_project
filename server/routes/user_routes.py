from flask import Blueprint


def build_user_routes(user_controller, require_auth):
    bp = Blueprint("users", __name__)

    bp.get("/me")(require_auth(user_controller.me))
    bp.put("/me")(require_auth(user_controller.update_me))

    # avatar (BLOB)
    bp.post("/me/avatar")(require_auth(user_controller.upload_my_avatar))
    bp.delete("/me/avatar")(require_auth(user_controller.delete_my_avatar))
    bp.get("/<int:user_id>/avatar")(user_controller.get_avatar)


    return bp
