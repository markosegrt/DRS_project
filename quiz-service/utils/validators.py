from middlewares.error_handler import AppError

def require_field(obj, key: str):
    if key not in obj or obj[key] in [None, "", []]:
        raise AppError(f"Missing field: {key}", 400)

def ensure_list(x, key: str):
    if not isinstance(x, list):
        raise AppError(f"Field '{key}' must be a list", 400)

def validate_quiz_payload(data: dict):
    require_field(data, "title")
    require_field(data, "duration")
    require_field(data, "questions")

    if not isinstance(data["duration"], int) or data["duration"] <= 0:
        raise AppError("duration must be positive integer (seconds)", 400)

    ensure_list(data["questions"], "questions")
    if len(data["questions"]) < 1:
        raise AppError("questions must have at least 1 item", 400)

    for i, q in enumerate(data["questions"]):
        if not isinstance(q, dict):
            raise AppError(f"question[{i}] must be object", 400)
        require_field(q, "text")
        require_field(q, "options")
        require_field(q, "points")
        require_field(q, "correctIndexes")

        ensure_list(q["options"], f"questions[{i}].options")
        ensure_list(q["correctIndexes"], f"questions[{i}].correctIndexes")

        if len(q["options"]) < 2:
            raise AppError(f"questions[{i}].options must have at least 2 options", 400)

        if not isinstance(q["points"], int) or q["points"] <= 0:
            raise AppError(f"questions[{i}].points must be positive int", 400)

        # correctIndexes moraju biti validni indexi opcija
        m = len(q["options"])
        for idx in q["correctIndexes"]:
            if not isinstance(idx, int) or idx < 0 or idx >= m:
                raise AppError(f"questions[{i}].correctIndexes contains invalid index", 400)

def validate_submit_payload(data: dict):
    require_field(data, "attemptId")
    require_field(data, "answers")
    ensure_list(data["answers"], "answers")
    for a in data["answers"]:
        if not isinstance(a, dict):
            raise AppError("answers items must be objects", 400)
        require_field(a, "questionIndex")
        require_field(a, "chosen")
        if not isinstance(a["questionIndex"], int) or a["questionIndex"] < 0:
            raise AppError("questionIndex invalid", 400)
        ensure_list(a["chosen"], "chosen")
        for c in a["chosen"]:
            if not isinstance(c, int) or c < 0:
                raise AppError("chosen must contain option indexes", 400)

def validate_reject_payload(data: dict):
    require_field(data, "reason")
