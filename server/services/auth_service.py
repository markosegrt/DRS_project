from datetime import datetime, timedelta, timezone
from models.db import db
from models.user import User
from models.revoked_token import RevokedToken
from utils.password_hasher import PasswordHasher
from utils.jwt_utils import JwtProvider


class AuthService:
    def __init__(self, hasher: PasswordHasher, jwtp: JwtProvider, max_failed: int, lockout_seconds: int):
        self.hasher = hasher
        self.jwtp = jwtp
        self.max_failed = max_failed
        self.lockout_seconds = lockout_seconds

    def register(self, dto) -> dict:
        if User.query.filter_by(email=dto.email).first():
            raise ValueError("Email already registered.")

        #debug
        print("PW DEBUG:", repr(dto.password), "TYPE:", type(dto.password), "LEN_BYTES:", len(str(dto.password).encode("utf-8")))

        u = User(
            first_name=dto.first_name,
            last_name=dto.last_name,
            email=dto.email,
            password_hash=self.hasher.hash(dto.password),
            birth_date=dto.birth_date,
            gender=dto.gender,
            country=dto.country,
            street=dto.street,
            street_number=dto.street_number,
            role="IGRAC",
            failed_logins=0,
            blocked_until=None,
        )
        db.session.add(u)
        db.session.commit()
        return {"id": u.id, "email": u.email, "role": u.role}

    def login(self, dto) -> dict:
        u = User.query.filter_by(email=dto.email).first()
        if not u:
            raise ValueError("Invalid credentials.")

        now = datetime.now(timezone.utc)
        if u.blocked_until and u.blocked_until.replace(tzinfo=timezone.utc) > now:
            raise ValueError("User temporarily locked due to failed logins.")

        if not self.hasher.verify(dto.password, u.password_hash):
            u.failed_logins = (u.failed_logins or 0) + 1
            if u.failed_logins >= self.max_failed:
                u.blocked_until = now + timedelta(seconds=self.lockout_seconds)
                db.session.commit()
                raise ValueError("Too many failed attempts. Temporarily locked.")
            db.session.commit()
            raise ValueError("Invalid credentials.")

        u.failed_logins = 0
        u.blocked_until = None
        db.session.commit()

        token = self.jwtp.issue(u.id, u.role)
        return {"access_token": token, "user": {"id": u.id, "email": u.email, "role": u.role}}

    def logout(self, jti: str, exp_epoch: int) -> dict:
        exp_dt = datetime.fromtimestamp(exp_epoch, tz=timezone.utc)
        db.session.add(RevokedToken(jti=jti, expires_at=exp_dt))
        db.session.commit()
        return {"message": "Logged out."}
