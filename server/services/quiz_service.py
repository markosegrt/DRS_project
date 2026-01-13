import requests


class QuizService:
    """
    Proxy ka quiz-servisu (DB2).
    KT1: moderator kreira -> admin dobija WS event.
    """
    def __init__(self, base_url: str, socketio):
        self.base_url = base_url.rstrip("/")
        self.socketio = socketio

    def create_quiz(self, jwt_token: str, role: str, payload: dict) -> dict:
        if role not in ["MODERATOR", "ADMIN"]:
            raise PermissionError("Only moderator/admin can create quizzes.")

        r = requests.post(
            f"{self.base_url}/quizzes",
            json=payload,
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        created = r.json()

        self.socketio.emit("quiz_pending", created, namespace="/ws")
        return created

    def approve_quiz(self, jwt_token: str, role: str, quiz_id: str) -> dict:
        if role != "ADMIN":
            raise PermissionError("Only admin can approve quizzes.")

        r = requests.post(
            f"{self.base_url}/admin/quizzes/{quiz_id}/approve",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        approved = r.json()

        self.socketio.emit("quiz_approved", approved, namespace="/ws")
        return approved

    def reject_quiz(self, jwt_token: str, role: str, quiz_id: str, reason: str) -> dict:
        if role != "ADMIN":
            raise PermissionError("Only admin can reject quizzes.")

        r = requests.post(
            f"{self.base_url}/admin/quizzes/{quiz_id}/reject",
            json={"reason": reason},
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        rejected = r.json()

        self.socketio.emit("quiz_rejected", rejected, namespace="/ws")
        return rejected
