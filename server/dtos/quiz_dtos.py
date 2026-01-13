from dataclasses import dataclass


@dataclass
class CreateQuizDTO:
    payload: dict

    @staticmethod
    def from_json(data: dict) -> "CreateQuizDTO":
        if "title" not in data or not data["title"]:
            raise ValueError("Missing field: title")
        if "duration" not in data:
            raise ValueError("Missing field: duration")
        if "questions" not in data or not isinstance(data["questions"], list) or len(data["questions"]) < 1:
            raise ValueError("Missing field: questions")
        return CreateQuizDTO(payload=data)


@dataclass
class RejectQuizDTO:
    reason: str

    @staticmethod
    def from_json(data: dict) -> "RejectQuizDTO":
        if "reason" not in data or not data["reason"]:
            raise ValueError("Missing field: reason")
        return RejectQuizDTO(reason=str(data["reason"]))
