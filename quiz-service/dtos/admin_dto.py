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
        reason = require_str(data, "reason", min_len=1)
        return RejectQuizDTO(reason=reason)
