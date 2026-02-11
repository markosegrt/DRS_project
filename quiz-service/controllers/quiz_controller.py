from flask import request, g

from dtos.quiz_dto import CreateQuizDTO
from dtos.admin_dto import RejectQuizDTO
from services.quiz_service import (
    create_quiz,
    list_approved_quizzes,
    get_quiz_safe_for_play,
    list_pending_quizzes,
    list_my_quizzes,
    approve_quiz,
    reject_quiz,
    update_quiz,
    delete_quiz,
)

def create():
    dto = CreateQuizDTO.from_json(request.json or {})
    doc = create_quiz(g.user_id, dto.to_dict())
    return doc, 201

def list_approved():
    items = list_approved_quizzes()
    return {"items": items}

def get_for_play(quiz_id: str):
    return get_quiz_safe_for_play(quiz_id)

def update(quiz_id: str):
    dto = CreateQuizDTO.from_json(request.json or {})
    return update_quiz(actor_user_id=g.user_id, actor_role=g.role, quiz_id=quiz_id, payload=dto.to_dict())

def delete(quiz_id: str):
    return delete_quiz(actor_user_id=g.user_id, actor_role=g.role, quiz_id=quiz_id)

# ADMIN (ako koristiš ove helper-e)
def pending():
    return {"items": list_pending_quizzes()}

def approve(quiz_id: str):
    return approve_quiz(quiz_id)

def reject(quiz_id: str):
    dto = RejectQuizDTO.from_json(request.json or {})
    return reject_quiz(quiz_id, dto.reason)

def mine():
    status = request.args.get("status")  # npr. REJECTED
    return {"items": list_my_quizzes(g.user_id, status)}

