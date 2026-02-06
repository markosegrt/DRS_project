from models.db import db
from models.user import User
from utils.mailer import Mailer


class UserService:
    def __init__(self, mailer: Mailer):
        self.mailer = mailer

    def get_me(self, user_id: int) -> dict:
        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")
        return self._public(u)

    def update_me(self, user_id: int, dto) -> dict:
        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")

        u.first_name = dto.first_name
        u.last_name = dto.last_name
        u.birth_date = dto.birth_date
        u.gender = dto.gender
        u.country = dto.country
        u.street = dto.street
        u.street_number = dto.street_number

        # ✅ Avatar se više NE menja kroz update_me (nema avatar_url)
        # Avatar se menja preko posebnih endpointa:
        # POST /users/me/avatar  (multipart)
        # DELETE /users/me/avatar

        db.session.commit()
        return self._public(u)

    # ✅ SET avatar (BLOB)
    def set_my_avatar(self, user_id: int, blob: bytes, mime: str) -> dict:
        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")

        # Ako želiš ograničenje uloga:
        if u.role not in ("IGRAC", "MODERATOR", "ADMIN"):
            raise ValueError("Only authenticated users can change profile image.")

        u.avatar_blob = blob
        u.avatar_mime = mime
        db.session.commit()
        return self._public(u)

    # ✅ DELETE avatar
    def delete_my_avatar(self, user_id: int) -> dict:
        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")

        u.avatar_blob = None
        u.avatar_mime = None
        db.session.commit()
        return self._public(u)

    def admin_list_users(self) -> list:
        return [self._public(u) for u in User.query.all()]

    def admin_delete_user(self, user_id: int) -> dict:
        u = User.query.get(user_id)
        if u:
            db.session.delete(u)
            db.session.commit()
        return {"message": "Deleted."}

    def admin_change_role(self, user_id: int, dto) -> dict:
        if dto.role not in ["IGRAC", "MODERATOR", "ADMIN"]:
            raise ValueError("Invalid role.")

        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")

        old = u.role
        u.role = dto.role
        db.session.commit()

        # Spec: after promotion to MODERATOR, user receives an email.
        if old != u.role and u.role == "MODERATOR":
            self.mailer.send(
                to=u.email,
                subject="Uloga promijenjena: MODERATOR",
                body=(
                    f"Pozdrav {u.first_name},\n\n"
                    "Administrator vam je promijenio ulogu na: MODERATOR.\n"
                    "Sada možete kreirati i uređivati kvizove.\n\n"
                    "Hvala što koristite platformu."
                ),
            )

        return self._public(u)

    def _public(self, u: User) -> dict:
        return {
            "id": u.id,
            "first_name": u.first_name,
            "last_name": u.last_name,
            "email": u.email,
            "birth_date": str(u.birth_date),
            "gender": u.gender,
            "country": u.country,
            "street": u.street,
            "street_number": u.street_number,

            # ✅ umesto avatar_url
            "has_avatar": True if getattr(u, "avatar_blob", None) else False,

            "role": u.role,
        }

    def handle_quiz_result(self, user_id: int, payload: dict) -> dict:
        """Receives quiz grading result from quiz-service and emails the player (spec)."""
        u = User.query.get(user_id)
        if not u:
            raise ValueError("User not found.")

        quiz_title = payload.get("quizTitle") or "Kviz"
        score = payload.get("score")
        elapsed = payload.get("elapsedSeconds")

        subject = f"Rezultat kviza: {quiz_title}"
        body_lines = [
            f"Pozdrav {u.first_name},",
            "",
            f"Vaš rezultat za kviz '{quiz_title}' je obrađen.",
            f"Osvojeni bodovi: {score}",
            f"Utrošeno vrijeme (s): {elapsed}",
            "",
            "Hvala što igrate!",
        ]
        self.mailer.send(to=u.email, subject=subject, body="\n".join(body_lines))
        return {"message": "Result email sent."}
