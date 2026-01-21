from utils.time_utils import seconds_between

def grade(quiz: dict, attempt: dict) -> tuple[int, int]:
    # elapsed
    elapsed = 0
    if attempt.get("startedAt") and attempt.get("submittedAt"):
        elapsed = seconds_between(attempt["startedAt"], attempt["submittedAt"])

    total = 0
    answers = attempt.get("answers", [])

    for a in answers:
        qi = int(a["questionIndex"])
        chosen = sorted(a.get("chosen", []))
        correct = sorted(quiz["questions"][qi].get("correctIndexes", []))
        if chosen == correct:
            total += int(quiz["questions"][qi].get("points", 0))

    return total, elapsed
