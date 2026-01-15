from flask import request, jsonify, g
from dtos.auth_dtos import RegisterDTO, LoginDTO

class AuthController:
    def __init__(self, auth_service):
        self.auth_service = auth_service

    def register(self):
        data = request.get_json(silent=True)
        dto = RegisterDTO.from_json(data)
        res = self.auth_service.register(dto)
        return jsonify(res), 201

    def login(self):
        data = request.get_json(silent=True)
        dto = LoginDTO.from_json(data)
        res = self.auth_service.login(dto)
        return jsonify(res), 200

    def logout(self):
        res = self.auth_service.logout(g.jti, g.exp)
        return jsonify(res), 200
