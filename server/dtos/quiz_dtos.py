from dataclasses import dataclass


@dataclass
class CreateQuizDTO:
    payload: dict

    @staticmethod
    def from_json(data: dict) -> "CreateQuizDTO":
        if not isinstance(data, dict):
            raise ValueError("Body must be an object")

        title = data.get("title")
        if not isinstance(title, str) or not title.strip():
            raise ValueError("Missing/invalid field: title")

        duration = data.get("duration")
        if not isinstance(duration, int) or duration <= 0:
            raise ValueError("Missing/invalid field: duration")

        questions = data.get("questions")
        if not isinstance(questions, list) or len(questions) < 1:
            raise ValueError("Missing/invalid field: questions")

        return CreateQuizDTO(payload=data)


@dataclass
class RejectQuizDTO:
    reason: str

    @staticmethod
    def from_json(data: dict) -> "RejectQuizDTO":
        if not isinstance(data, dict):
            raise ValueError("Body must be an object")

        reason = data.get("reason")
        if not isinstance(reason, str) or len(reason.strip()) < 5:
            raise ValueError("Missing/invalid field: reason")

        if len(reason.strip()) > 300:
            raise ValueError("Reason too long (max 300)")

        return RejectQuizDTO(reason=reason.strip())
