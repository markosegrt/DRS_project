from flask import request, jsonify
from dtos.user_dtos import ChangeRoleDTO

class AdminController:
    def __init__(self, user_service):
        self.user_service = user_service

    def list_users(self):
        return jsonify(self.user_service.admin_list_users()), 200

    def change_role(self, user_id: int):
        data = request.get_json(silent=True)
        dto = ChangeRoleDTO.from_json(data)
        return jsonify(self.user_service.admin_change_role(user_id, dto)), 200

    def delete_user(self, user_id: int):
        return jsonify(self.user_service.admin_delete_user(user_id)), 200
