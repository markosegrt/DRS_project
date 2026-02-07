from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Dict

from utils.validators import require_object, require_str


@dataclass(frozen=True)
class RejectQuizDTO:
    reason: str

    @staticmethod
    def from_json(data: Dict[str, Any]) -> "RejectQuizDTO":
        data = require_object(data, "Body must be a JSON object")

        # smislen razlog (da ne bude "a" ili prazno)
        reason = require_str(
            data,
            "reason",
            min_len=5,
            max_len=300,
        )

        return RejectQuizDTO(reason=reason)
