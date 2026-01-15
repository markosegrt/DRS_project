from flask import jsonify
from dtos.validators import ValidationError


def register_error_handlers(app):
    @app.errorhandler(ValidationError)
    def handle_validation_error(e: ValidationError):
        return jsonify({"error": e.message, "fields": e.fields or {}}), 400

    @app.errorhandler(ValueError)
    def handle_value_error(e):
        return jsonify({"error": str(e)}), 400

    @app.errorhandler(PermissionError)
    def handle_permission_error(e):
        return jsonify({"error": str(e)}), 403

    @app.errorhandler(Exception)
    def handle_generic(e):
        return jsonify({"error": "Internal server error", "detail": str(e)}), 500
