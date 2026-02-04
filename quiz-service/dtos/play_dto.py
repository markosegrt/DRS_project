from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List

from middlewares.error_handler import AppError
from utils.validators import require_object, require_int, require_int_list, require_list


@dataclass(frozen=True)
class SubmitAnswerDTO:
    questionIndex: int
    chosen: List[int]

    @staticmethod
    def from_json(data: Dict[str, Any]) -> "SubmitAnswerDTO":
        data = require_object(data, "Each answer must be a JSON object")

        qi = require_int(data, "questionIndex", min_val=0)
        chosen_raw = data.get("chosen")
        if chosen_raw is None:
            raise AppError("Missing field: chosen", 400)

        chosen = require_int_list(
            chosen_raw,
            min_len=0,
            min_val=0,
            path="chosen",
        )

        return SubmitAnswerDTO(questionIndex=qi, chosen=chosen)


@dataclass(frozen=True)
class SubmitAttemptDTO:
    attemptId: str
    answers: List[SubmitAnswerDTO]

    @staticmethod
    def from_json(data: Dict[str, Any]) -> "SubmitAttemptDTO":
        data = require_object(data, "Body must be a JSON object")

        # attemptId: dozvoli string ili int, ali spremi kao string
        attempt_raw = data.get("attemptId")
        if attempt_raw is None or attempt_raw == "":
            raise AppError("Missing field: attemptId", 400)
        attempt_id = str(attempt_raw)

        answers_raw = require_list(data, "answers", min_len=0)
        answers = [SubmitAnswerDTO.from_json(a) for a in answers_raw]

        return SubmitAttemptDTO(attemptId=attempt_id, answers=answers)
