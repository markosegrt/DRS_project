from flask import request, jsonify, g
from dtos.quiz_dtos import CreateQuizDTO, RejectQuizDTO


class QuizController:
    def __init__(self, quiz_service):
        self.quiz_service = quiz_service

    def create_quiz(self):
        dto = CreateQuizDTO.from_json(request.get_json(force=True))
        return jsonify(self.quiz_service.create_quiz(g.token, g.role, dto.payload)), 201

    def approve_quiz(self, quiz_id: str):
        return jsonify(self.quiz_service.approve_quiz(g.token, g.role, quiz_id)), 200

    def reject_quiz(self, quiz_id: str):
        dto = RejectQuizDTO.from_json(request.get_json(force=True))
        return jsonify(self.quiz_service.reject_quiz(g.token, g.role, quiz_id, dto.reason)), 200
