from flask import Blueprint
from middlewares.auth_middleware import require_auth
from middlewares.role_middleware import require_roles
from controllers import admin_controller

admin_bp = Blueprint("admin_bp", __name__)

@admin_bp.get("/admin/quizzes/pending")
@require_auth
@require_roles("ADMIN")
def pending():
    return admin_controller.pending()

@admin_bp.post("/admin/quizzes/<quiz_id>/approve")
@require_auth
@require_roles("ADMIN")
def approve(quiz_id):
    return admin_controller.approve(quiz_id)

@admin_bp.post("/admin/quizzes/<quiz_id>/reject")
@require_auth
@require_roles("ADMIN")
def reject(quiz_id):
    return admin_controller.reject(quiz_id)
