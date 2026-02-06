from flask import request, g

from dtos.play_dto import SubmitAttemptDTO
from services.play_service import start_attempt, submit_attempt, leaderboard as leaderboard_service


def start(quiz_id: str):
    attempt = start_attempt(user_id=g.user_id, quiz_id=quiz_id)
    return attempt  # {"attemptId": ...}


def submit(quiz_id: str):
    dto = SubmitAttemptDTO.from_json(request.json or {})
    return submit_attempt(
        user_id=g.user_id,
        quiz_id=quiz_id,
        attempt_id=dto.attemptId,
        answers=[{"questionIndex": a.questionIndex, "chosen": a.chosen} for a in dto.answers],
        bearer=g.bearer,  # prosleđujemo dalje
    )


def leaderboard(quiz_id: str):
    return leaderboard_service(quiz_id)
