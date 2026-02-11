import json
import requests
from models.user import User
from utils.pdf_report import build_quiz_report_pdf
from infrastructure.cache import redis_client

class QuizService:
    """
    Proxy ka quiz-servisu (DB2).
    KT1: moderator kreira -> admin dobija WS event.
    """

    def __init__(self, base_url: str, socketio, mailer):
        self.base_url = base_url.rstrip("/")
        self.socketio = socketio
        self.mailer = mailer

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

        self.socketio.emit("quiz_pending", created)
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

        self.socketio.emit("quiz_approved",approved)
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

        self.socketio.emit("quiz_rejected", rejected)
        return rejected

    def list_approved(self, jwt_token: str) -> dict:
        r = requests.get(
            f"{self.base_url}/quizzes",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    def get_quiz(self, jwt_token: str, quiz_id: str) -> dict:
        r = requests.get(
            f"{self.base_url}/quizzes/{quiz_id}",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    def pending_quizzes(self, jwt_token: str, role: str) -> dict:
        if role != "ADMIN":
            raise PermissionError("Only admin can view pending quizzes.")

        r = requests.get(
            f"{self.base_url}/admin/quizzes/pending",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    #  UPDATE kviza (MODERATOR/ADMIN)
    def update_quiz(self, jwt_token: str, role: str, quiz_id: str, payload: dict) -> dict:
        if role not in ["MODERATOR", "ADMIN"]:
            raise PermissionError("Only moderator/admin can update quizzes.")

        r = requests.put(
            f"{self.base_url}/quizzes/{quiz_id}",
            json=payload,
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        updated = r.json()

        # ako je moderator editovao (rejected -> edit), quiz-service ga vraća na PENDING.
        try:
            if updated.get("status") == "PENDING":
                self.socketio.emit("quiz_pending", updated)
        except Exception as e:
            print("[WS] emit quiz_pending failed:", e)

        return updated

    # DELETE kviza (MODERATOR/ADMIN)
    def delete_quiz(self, jwt_token: str, role: str, quiz_id: str) -> dict:
        if role not in ["MODERATOR", "ADMIN"]:
            raise PermissionError("Only moderator/admin can delete quizzes.")

        r = requests.delete(
            f"{self.base_url}/quizzes/{quiz_id}",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    def start_quiz(self, jwt_token: str, quiz_id: str) -> dict:
        r = requests.post(
            f"{self.base_url}/play/quizzes/{quiz_id}/start",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    def submit_quiz(self, jwt_token: str, quiz_id: str, payload: dict) -> dict:
        r = requests.post(
            f"{self.base_url}/play/quizzes/{quiz_id}/submit",
            json=payload,
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=20,
        )
        r.raise_for_status()
        return r.json()

    def leaderboard(self, jwt_token: str, quiz_id: str) -> dict:
        cache_key = f"leaderboard:{quiz_id}"
        
        # 1. ČITANJE IZ REDISA
        try:
            cached_data = redis_client.get(cache_key)
            if cached_data:
                print(f"--- [REDIS HIT] Vraćam rang listu za {quiz_id} ---")
                return json.loads(cached_data)
        except Exception as e:
            print(f"--- [REDIS ERROR] Greška pri čitanju: {e} ---")

        # 2. DOVLAČENJE PODATAKA (Baza/Servis)
        try:
            quiz = self.get_quiz(jwt_token, quiz_id)
            quiz_title = quiz.get("title") or quiz.get("name") or "Kviz"

            r = requests.get(
                f"{self.base_url}/play/quizzes/{quiz_id}/leaderboard",
                headers={"Authorization": f"Bearer {jwt_token}"},
                timeout=10,
            )
            r.raise_for_status()
            resp = r.json() or {}
            items = resp.get("items", [])
        except Exception as e:
            print(f"--- [ERROR] Ne mogu da dovučem podatke sa Quiz-Servisa: {e} ---")
            return {"error": "Quiz service unavailable"}

        # 3. ENRICHMENT (Spajanje sa korisnicima)
        enriched = []
        for idx, item in enumerate(items, start=1):
            user = User.query.get(item.get("userId"))
            if user:
                enriched.append({
                    "rank": idx,
                    "points": item.get("points", 0),
                    "timeSpent": item.get("timeSpent"),
                    "user": {
                        "id": user.id,
                        "email": user.email,
                        "displayName": f"{user.first_name} {user.last_name}".strip()
                    }
                })

        result = {
            "quizId": quiz_id,
            "quizTitle": quiz_title,
            "items": enriched
        }

        # 4. UPIS U REDIS (Samo ako imamo podatke!)
        if enriched:
            try:
                redis_client.setex(cache_key, 60, json.dumps(result))
                print(f"--- [REDIS UPIS] Sačuvano u keš za {quiz_id} ---")
            except Exception as e:
                print(f"--- [REDIS ERROR] Greška pri upisu: {e} ---")
        else:
            print("--- [DEBUG] Rang lista je prazna, preskačem keširanje ---")

        return result
        

    def attempt_status(self, jwt_token: str, attempt_id: str) -> dict:
        r = requests.get(
            f"{self.base_url}/play/attempts/{attempt_id}",
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

    def send_report(self, jwt_token: str, role: str, user_id: int, quiz_id: str) -> dict:
        if role != "ADMIN":
            raise PermissionError("Only admin can generate PDF report.")

        admin = User.query.get(user_id)
        if not admin or not admin.email:
            raise ValueError("Admin email not found.")

        data = self.leaderboard(jwt_token, quiz_id)
        quiz_title = data.get("quizTitle") or "Kviz"
        items = data.get("items", [])

        pdf_bytes = build_quiz_report_pdf(quiz_title, items)

        subject = f"PDF izvještaj - {quiz_title}"
        body = (
            f"Zdravo,\n\n"
            f"U prilogu je PDF izvještaj o rezultatima kviza: {quiz_title}\n"
            f"Ukupno zapisa: {len(items)}\n\n"
            f"DRS Quiz"
        )

        self.socketio 

        self.mailer.send(
            to_email=admin.email,
            subject=subject,
            body=body,
            attachments=[
                {
                    "filename": f"izvjestaj_{quiz_id}.pdf",
                    "data": pdf_bytes,
                    "maintype": "application",
                    "subtype": "pdf",
                }
            ],
        )

        return {"ok": True, "sentTo": admin.email, "quizId": quiz_id}

    def my_quizzes(self, jwt_token: str, role: str, status: str = None) -> dict:
        if role != "MODERATOR":
            raise PermissionError("Only moderator can view own quizzes.")

        params = {}
        if status:
            params["status"] = status

        r = requests.get(
            f"{self.base_url}/quizzes/mine",
            params=params,
            headers={"Authorization": f"Bearer {jwt_token}"},
            timeout=10,
        )
        r.raise_for_status()
        return r.json()

