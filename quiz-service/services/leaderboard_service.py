from services.db_service import get_db

def get_leaderboard(quiz_id: str, limit: int = 20) -> list[dict]:
    db = get_db()
    rows = list(db.attempts.find({"quizId": quiz_id, "status": "DONE"}, {"answers": 0}))
    rows.sort(key=lambda r: (-int(r.get("score", 0)), int(r.get("elapsedSeconds", 10**9))))
    out = []
    for r in rows[:limit]:
        out.append({
            "userId": r["userId"],
            "elapsedSeconds": r["elapsedSeconds"],
            "score": r["score"]
        })
    return out
