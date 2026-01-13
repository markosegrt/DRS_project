from functools import wraps
from flask import request, g
from models.revoked_token import RevokedToken
from utils.jwt_utils import JwtProvider


def require_auth(jwt_provider: JwtProvider):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            auth = request.headers.get("Authorization", "")
            if not auth.startswith("Bearer "):
                raise PermissionError("Missing Bearer token.")

            token = auth.split(" ", 1)[1].strip()
            claims = jwt_provider.decode(token)

            if RevokedToken.query.filter_by(jti=claims.jti).first() is not None:
                raise PermissionError("Token revoked (logged out).")

            g.user_id = claims.sub
            g.role = claims.role
            g.token = token
            g.jti = claims.jti
            g.exp = claims.exp
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def require_role(*roles: str):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if getattr(g, "role", None) not in roles:
                raise PermissionError("Forbidden (role).")
            return fn(*args, **kwargs)
        return wrapper
    return decorator
