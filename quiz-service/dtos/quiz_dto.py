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

# granice (praktične)
MAX_TITLE_LEN = 120
MAX_DURATION_SEC = 3600
MAX_QUESTIONS = 50
MAX_OPTIONS = 10
MAX_TEXT_LEN = 500
MAX_OPTION_LEN = 200
MAX_POINTS = 1000


@dataclass(frozen=True)
class CreateQuestionDTO:
    text: str
    options: List[str]
    points: int
    correctIndexes: List[int]

    @staticmethod
    def from_json(data: Dict[str, Any], index: int) -> "CreateQuestionDTO":
        data = require_object(data, f"questions[{index}] must be a JSON object")

        text = require_str(
            data,
            "text",
            min_len=1,
            max_len=MAX_TEXT_LEN,
            path=f"questions[{index}].text",
        )

        options_raw = require_list(
            data,
            "options",
            min_len=2,
            path=f"questions[{index}].options",
        )

        if len(options_raw) > MAX_OPTIONS:
            raise AppError(f"Too many options in questions[{index}] (max {MAX_OPTIONS})", 400)

        options: List[str] = []
        for i, opt in enumerate(options_raw):
            if not isinstance(opt, str):
                raise AppError(f"Field 'questions[{index}].options[{i}]' must be a string", 400)
            opt2 = opt.strip()
            if not opt2:
                raise AppError(f"Field 'questions[{index}].options[{i}]' is empty", 400)
            if len(opt2) > MAX_OPTION_LEN:
                raise AppError(f"Field 'questions[{index}].options[{i}]' is too long (max {MAX_OPTION_LEN})", 400)
            options.append(opt2)

        points = require_int(
            data,
            "points",
            min_val=1,
            max_val=MAX_POINTS,
            path=f"questions[{index}].points",
        )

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

        #  bez duplih correct indexa
        if len(set(correct)) != len(correct):
            raise AppError(f"Field 'questions[{index}].correctIndexes' contains duplicates", 400)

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

        title = require_str(data, "title", min_len=1, max_len=MAX_TITLE_LEN)
        duration = require_int(data, "duration", min_val=1, max_val=MAX_DURATION_SEC)

        questions_raw = require_list(data, "questions", min_len=1)
        if len(questions_raw) > MAX_QUESTIONS:
            raise AppError(f"Too many questions (max {MAX_QUESTIONS})", 400)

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
