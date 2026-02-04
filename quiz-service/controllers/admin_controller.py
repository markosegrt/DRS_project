from flask import request

from dtos.admin_dto import RejectQuizDTO
from services.admin_service import list_pending, approve_quiz, reject_quiz

def pending():
    return {"items": list_pending()}

def approve(quiz_id: str):
    return approve_quiz(quiz_id)

def reject(quiz_id: str):
    dto = RejectQuizDTO.from_json(request.json or {})
    return reject_quiz(quiz_id, dto.reason)
