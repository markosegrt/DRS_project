from flask import request, g
from middlewares.error_handler import AppError
from utils.validators import validate_quiz_payload
from services.quiz_service import create_quiz, list_approved_quizzes, get_quiz_safe_for_play

def create():
    data = request.json or {}
    validate_quiz_payload(data)
    doc = create_quiz(g.user_id, data)
    return doc, 201

def list_approved():
    items = list_approved_quizzes()
    return {"items": items}

def get_for_play(quiz_id: str):
    quiz = get_quiz_safe_for_play(quiz_id)
    return quiz
