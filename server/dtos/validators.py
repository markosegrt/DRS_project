from __future__ import annotations

from dataclasses import dataclass
from datetime import date
import re
from typing import Any, Dict, Iterable, Optional

from urllib.parse import urlparse


EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

ALLOWED_ROLES = {"IGRAC", "MODERATOR", "ADMIN"}

ALLOWED_GENDERS = {"M", "F"}


@dataclass
class ValidationError(ValueError):
    """
    Koristimo polja (fields) da frontend može direktno prikazati greške ispod inputa.
    """
    message: str = "Validation failed"
    fields: Optional[Dict[str, str]] = None

    def __str__(self) -> str:
        return self.message


def _add_err(errors: Dict[str, str], field: str, msg: str) -> None:
    if field not in errors:  # čuvamo prvu grešku po polju
        errors[field] = msg


def require_dict(data: Any) -> dict:
    if not isinstance(data, dict):
        raise ValidationError("Invalid JSON body", {"body": "Request body must be a JSON object"})
    return data


def require_str(
    field: str,
    value: Any,
    errors: Dict[str, str],
    *,
    min_len: int = 1,
    max_len: int = 255,
    strip: bool = True,
    lower: bool = False,
) -> str:
    if value is None:
        _add_err(errors, field, "Field is required")
        return ""

    s = str(value)
    if strip:
        s = s.strip()
    if lower:
        s = s.lower()

    if len(s) < min_len:
        _add_err(errors, field, f"Must be at least {min_len} characters")
    if len(s) > max_len:
        _add_err(errors, field, f"Must be at most {max_len} characters")

    return s


def validate_email(field: str, email: str, errors: Dict[str, str]) -> None:
    if email and not EMAIL_RE.match(email):
        _add_err(errors, field, "Invalid email format")


def validate_password(field: str, password: str, errors: Dict[str, str], *, min_len: int = 8) -> None:
    # bcrypt limit: 72 bytes (UTF-8)
    if password and len(password.encode("utf-8")) > 72:
        _add_err(errors, field, "Password too long (bcrypt limit is 72 bytes)")
        return

    if password and len(password) < min_len:
        _add_err(errors, field, f"Password must be at least {min_len} characters")


def parse_date_iso(field: str, value: str, errors: Dict[str, str]) -> Optional[date]:
    """
    Očekujemo YYYY-MM-DD.
    DTO može čuvati string, ali je korisno da validiramo i parsiramo.
    """
    if not value:
        return None
    try:
        y, m, d = value.split("-")
        return date(int(y), int(m), int(d))
    except Exception:
        _add_err(errors, field, "Invalid date format. Use YYYY-MM-DD")
        return None


def validate_enum(field: str, value: str, allowed: Iterable[str], errors: Dict[str, str]) -> None:
    if value and value not in set(allowed):
        _add_err(errors, field, f"Invalid value. Allowed: {', '.join(sorted(set(allowed)))}")


def raise_if_errors(errors: Dict[str, str], message: str = "Validation failed") -> None:
    if errors:
        raise ValidationError(message, errors)

def validate_https_url(field: str, value: str, errors: dict, *, max_len: int = 500) -> None:
    """Validira da je value prazan ili https URL."""
    if value is None:
        return
    s = str(value).strip()
    if not s:
        return
    if len(s) > max_len:
        if field not in errors:
            errors[field] = f"Must be at most {max_len} characters"
        return
    try:
        u = urlparse(s)
        if u.scheme != "https" or not u.netloc:
            if field not in errors:
                errors[field] = "Must be a valid https:// URL"
    except Exception:
        if field not in errors:
            errors[field] = "Must be a valid https:// URL"
