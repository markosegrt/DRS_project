import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
import jwt


@dataclass(frozen=True)
class JwtClaims:
    sub: int
    role: str
    jti: str
    exp: int


class JwtProvider:
    def __init__(self, secret: str, issuer: str, audience: str, access_minutes: int):
        self.secret = secret
        self.issuer = issuer
        self.audience = audience
        self.access_minutes = access_minutes

    def issue(self, user_id: int, role: str) -> str:
        now = datetime.now(timezone.utc)
        exp = now + timedelta(minutes=self.access_minutes)
        jti = secrets.token_hex(16)
        payload = {
            "sub": str(user_id),
            "role": role,
            "jti": jti,
            "iat": int(now.timestamp()),
            "exp": int(exp.timestamp()),
            "iss": self.issuer,
            "aud": self.audience,
        }
        return jwt.encode(payload, self.secret, algorithm="HS256")

    def decode(self, token: str) -> JwtClaims:
        payload = jwt.decode(
            token,
            self.secret,
            algorithms=["HS256"],
            audience=self.audience,
            issuer=self.issuer,
        )
        return JwtClaims(
            sub=int(payload["sub"]),
            role=str(payload["role"]),
            jti=str(payload["jti"]),
            exp=int(payload["exp"]),
        )
