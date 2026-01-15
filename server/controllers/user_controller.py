from flask import request, jsonify, g
from dtos.user_dtos import UpdateProfileDTO

class UserController:
    def __init__(self, user_service):
        self.user_service = user_service

    def me(self):
        return jsonify(self.user_service.get_me(g.user_id)), 200

    def update_me(self):
        data = request.get_json(silent=True)
        dto = UpdateProfileDTO.from_json(data)
        return jsonify(self.user_service.update_me(g.user_id, dto)), 200
