import os
import jwt
from functools import wraps
from flask import request, g
from middlewares.error_handler import AppError

def _decode_bearer_token():
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise AppError("Missing or invalid Authorization header", 401)

    token = auth.split(" ", 1)[1]
    try:
        payload = jwt.decode(
            token,
            os.getenv("JWT_SECRET"),
            algorithms=["HS256"],
            audience=os.getenv("JWT_AUDIENCE"),
            issuer=os.getenv("JWT_ISSUER"),
        )
        return payload
    except Exception:
        raise AppError("Invalid token", 401)

def require_auth(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        payload = _decode_bearer_token()
        g.user_id = int(payload.get("sub"))
        g.role = payload.get("role")
        g.bearer = request.headers.get("Authorization")  # prosleđujemo dalje serveru posle obrade
        return fn(*args, **kwargs)
    return wrapper
