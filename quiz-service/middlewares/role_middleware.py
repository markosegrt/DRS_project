from functools import wraps
from flask import g
from middlewares.error_handler import AppError

def require_roles(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if getattr(g, "role", None) not in roles:
                raise AppError("Forbidden", 403)
            return fn(*args, **kwargs)
        return wrapper
    return decorator
