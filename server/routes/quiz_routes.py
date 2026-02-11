from flask import Blueprint


def build_quiz_routes(quiz_controller, require_auth, require_role):
    bp = Blueprint("quizzes", __name__)

    # CREATE (moderator/admin)
    bp.add_url_rule(
        "",
        endpoint="create_quiz",
        view_func=require_auth(require_role("MODERATOR", "ADMIN")(quiz_controller.create_quiz)),
        methods=["POST"],
    )

    # LIST approved (ulogovan)
    bp.add_url_rule(
        "",
        endpoint="list_approved",
        view_func=require_auth(quiz_controller.list_approved),
        methods=["GET"],
    )

    # GET quiz by id (ulogovan)
    bp.add_url_rule(
        "/<quiz_id>",
        endpoint="get_quiz",
        view_func=require_auth(quiz_controller.get_quiz),
        methods=["GET"],
    )

    #  PLAY (SAMO IGRAC)
    bp.add_url_rule(
        "/<quiz_id>/start",
        endpoint="start_quiz",
        view_func=require_auth(require_role("IGRAC")(quiz_controller.start)),
        methods=["POST"],
    )

    bp.add_url_rule(
        "/<quiz_id>/submit",
        endpoint="submit_quiz",
        view_func=require_auth(require_role("IGRAC")(quiz_controller.submit)),
        methods=["POST"],
    )

    # LEADERBOARD (ulogovan)
    bp.add_url_rule(
        "/<quiz_id>/leaderboard",
        endpoint="leaderboard",
        view_func=require_auth(quiz_controller.leaderboard),
        methods=["GET"],
    )

    # ADMIN: pending + approve/reject
    bp.add_url_rule(
        "/pending",
        endpoint="pending_quizzes",
        view_func=require_auth(require_role("ADMIN")(quiz_controller.pending)),
        methods=["GET"],
    )

    # MODERATOR: own quizzes (filter by status, e.g. REJECTED)
    bp.add_url_rule(
        "/mine",
        endpoint="my_quizzes",
        view_func=require_auth(require_role("MODERATOR")(quiz_controller.my_quizzes)),
        methods=["GET"],
    )

    bp.add_url_rule(
        "/<quiz_id>/approve",
        endpoint="approve_quiz",
        view_func=require_auth(require_role("ADMIN")(quiz_controller.approve_quiz)),
        methods=["POST"],
    )

    bp.add_url_rule(
        "/<quiz_id>/reject",
        endpoint="reject_quiz",
        view_func=require_auth(require_role("ADMIN")(quiz_controller.reject_quiz)),
        methods=["POST"],
    )

    # UPDATE (moderator/admin)
    bp.add_url_rule(
        "/<quiz_id>",
        endpoint="update_quiz",
        view_func=require_auth(require_role("MODERATOR", "ADMIN")(quiz_controller.update_quiz)),
        methods=["PUT"],
    )

    # DELETE (moderator/admin)
    bp.add_url_rule(
        "/<quiz_id>",
        endpoint="delete_quiz",
        view_func=require_auth(require_role("MODERATOR", "ADMIN")(quiz_controller.delete_quiz)),
        methods=["DELETE"],
    )

    # Attempt status (ulogovan) - može ostati ovako
    bp.add_url_rule(
        "/attempts/<attempt_id>",
        endpoint="attempt_status",
        view_func=require_auth(quiz_controller.attempt_status),
        methods=["GET"],
    )

    # ADMIN: PDF izvještaj (kreira i šalje mail)
    bp.add_url_rule(
        "/<quiz_id>/report",
        endpoint="report_pdf_and_email",
        view_func=require_auth(require_role("ADMIN")(quiz_controller.report_pdf_and_email)),
        methods=["POST"],
    )

    return bp
