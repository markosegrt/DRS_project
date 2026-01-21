from flask import request
from utils.validators import validate_reject_payload
from services.admin_service import list_pending, approve_quiz, reject_quiz

def pending():
    return {"items": list_pending()}

def approve(quiz_id: str):
    return approve_quiz(quiz_id)

def reject(quiz_id: str):
    data = request.json or {}
    validate_reject_payload(data)
    return reject_quiz(quiz_id, data["reason"])
