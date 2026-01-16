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

        # Avatar:
        # - ako avatar_url NIJE poslat -> ne diraj postojeće
        # - ako avatar_url poslat:
        #     - string -> postavi
        #     - None/"" -> obriši
        if hasattr(dto, "avatar_url_provided") and dto.avatar_url_provided:
            if u.role not in ("IGRAC", "MODERATOR"):
                raise ValueError("Only IGRAC or MODERATOR can change profile image.")
            u.avatar_url = dto.avatar_url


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

        if old != u.role:
            self.mailer.send(
                to=u.email,
                subject="Role changed",
                body=f"Your role has been changed from {old} to {u.role}.",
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
            "avatar_url": getattr(u, "avatar_url", None),
            "role": u.role,
        }
