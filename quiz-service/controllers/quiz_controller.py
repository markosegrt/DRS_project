from flask import request, g
from utils.validators import validate_quiz_payload, validate_reject_payload
from services.quiz_service import (
    create_quiz,
    list_approved_quizzes,
    get_quiz_safe_for_play,
    list_pending_quizzes,
    approve_quiz,
    reject_quiz,
)

def create():
    data = request.json or {}
    validate_quiz_payload(data)
    doc = create_quiz(g.user_id, data)
    return doc, 201

def list_approved():
    items = list_approved_quizzes()
    return {"items": items}

def get_for_play(quiz_id: str):
    return get_quiz_safe_for_play(quiz_id)

# ADMIN
def pending():
    return {"items": list_pending_quizzes()}

def approve(quiz_id: str):
    return approve_quiz(quiz_id)

def reject(quiz_id: str):
    data = request.json or {}
    validate_reject_payload(data)
    return reject_quiz(quiz_id, data["reason"])
