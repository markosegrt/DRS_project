from flask import request, jsonify, g

class InternalController:
    def __init__(self, user_service):
        self.user_service = user_service

    def quiz_result(self):
        payload = request.get_json(silent=True) or {}

        # Sigurnost: token sub mora biti isti kao userId iz payload-a
        payload_user_id = payload.get("userId")
        if payload_user_id is None or int(payload_user_id) != int(g.user_id):
            return jsonify({"error": "userId mismatch"}), 403

        return jsonify(self.user_service.handle_quiz_result(g.user_id, payload)), 200
