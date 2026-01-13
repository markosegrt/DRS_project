from flask import request, jsonify, g
from dtos.auth_dtos import RegisterDTO, LoginDTO


class AuthController:
    def __init__(self, auth_service):
        self.auth_service = auth_service

    def register(self):
        dto = RegisterDTO.from_json(request.get_json(force=True))
        res = self.auth_service.register(dto)
        return jsonify(res), 201

    def login(self):
        dto = LoginDTO.from_json(request.get_json(force=True))
        res = self.auth_service.login(dto)
        return jsonify(res), 200

    def logout(self):
        res = self.auth_service.logout(g.jti, g.exp)
        return jsonify(res), 200
