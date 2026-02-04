from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict, List

from middlewares.error_handler import AppError
from utils.validators import (
    require_object,
    require_str,
    require_int,
    require_list,
    require_int_list,
)


@dataclass(frozen=True)
class CreateQuestionDTO:
    text: str
    options: List[str]
    points: int
    correctIndexes: List[int]

    @staticmethod
    def from_json(data: Dict[str, Any], index: int) -> "CreateQuestionDTO":
        data = require_object(data, f"questions[{index}] must be a JSON object")

        text = require_str(data, "text", min_len=1, path=f"questions[{index}].text")

        options_raw = require_list(data, "options", min_len=2, path=f"questions[{index}].options")
        options: List[str] = []
        for i, opt in enumerate(options_raw):
            if not isinstance(opt, str):
                raise AppError(f"Field 'questions[{index}].options[{i}]' must be a string", 400)
            opt2 = opt.strip()
            if not opt2:
                raise AppError(f"Field 'questions[{index}].options[{i}]' is empty", 400)
            options.append(opt2)

        points = require_int(data, "points", min_val=1, path=f"questions[{index}].points")

        correct_raw = data.get("correctIndexes")
        if correct_raw is None:
            raise AppError(f"Missing field: questions[{index}].correctIndexes", 400)

        correct = require_int_list(
            correct_raw,
            min_len=1,
            min_val=0,
            max_val=len(options) - 1,
            path=f"questions[{index}].correctIndexes",
        )

        return CreateQuestionDTO(
            text=text,
            options=options,
            points=points,
            correctIndexes=correct,
        )


@dataclass(frozen=True)
class CreateQuizDTO:
    title: str
    duration: int
    questions: List[CreateQuestionDTO]

    @staticmethod
    def from_json(data: Dict[str, Any]) -> "CreateQuizDTO":
        data = require_object(data, "Body must be a JSON object")

        title = require_str(data, "title", min_len=1)
        duration = require_int(data, "duration", min_val=1)

        questions_raw = require_list(data, "questions", min_len=1)
        questions = [CreateQuestionDTO.from_json(q, i) for i, q in enumerate(questions_raw)]

        return CreateQuizDTO(title=title, duration=duration, questions=questions)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "duration": self.duration,
            "questions": [
                {
                    "text": q.text,
                    "options": q.options,
                    "points": q.points,
                    "correctIndexes": q.correctIndexes,
                }
                for q in self.questions
            ],
        }
