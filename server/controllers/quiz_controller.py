from flask import request, jsonify, g
from dtos.quiz_dtos import CreateQuizDTO, RejectQuizDTO


class QuizController:
    def __init__(self, quiz_service):
        self.quiz_service = quiz_service

    def create_quiz(self):
        dto = CreateQuizDTO.from_json(request.get_json(force=True))
        return jsonify(self.quiz_service.create_quiz(g.token, g.role, dto.payload)), 201

    def list_approved(self):
        return jsonify(self.quiz_service.list_approved(g.token)), 200

    def get_quiz(self, quiz_id: str):
        return jsonify(self.quiz_service.get_quiz(g.token, quiz_id)), 200

    def pending(self):
        return jsonify(self.quiz_service.pending_quizzes(g.token, g.role)), 200

    def approve_quiz(self, quiz_id: str):
        return jsonify(self.quiz_service.approve_quiz(g.token, g.role, quiz_id)), 200

    def reject_quiz(self, quiz_id: str):
        dto = RejectQuizDTO.from_json(request.get_json(force=True))
        return jsonify(self.quiz_service.reject_quiz(g.token, g.role, quiz_id, dto.reason)), 200

    def start(self, quiz_id: str):
        return jsonify(self.quiz_service.start_quiz(g.token, quiz_id)), 200

    def submit(self, quiz_id: str):
        payload = request.get_json(force=True) or {}
        return jsonify(self.quiz_service.submit_quiz(g.token, quiz_id, payload)), 200

    def leaderboard(self, quiz_id: str):
        return jsonify(self.quiz_service.leaderboard(g.token, quiz_id)), 200

    def update_quiz(self, quiz_id: str):
        payload = request.get_json(force=True) or {}
        return jsonify(self.quiz_service.update_quiz(g.token, g.role, quiz_id, payload)), 200

    def delete_quiz(self, quiz_id: str):
        return jsonify(self.quiz_service.delete_quiz(g.token, g.role, quiz_id)), 200

    def attempt_status(self, attempt_id: str):
        return jsonify(self.quiz_service.attempt_status(g.token, attempt_id)), 200

    def report_pdf_and_email(self, quiz_id: str):
        result = self.quiz_service.send_report(jwt_token=g.token,role=g.role,user_id=g.user_id,quiz_id=quiz_id,)
        return jsonify(result), 200

    def my_quizzes(self):
        status = request.args.get("status")
        return jsonify(self.quiz_service.my_quizzes(g.token, g.role, status)), 200

