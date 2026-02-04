from __future__ import annotations

from typing import Any, Dict, List, Optional

from middlewares.error_handler import AppError


def require_object(value: Any, msg: str = "Body must be a JSON object") -> Dict[str, Any]:
    if not isinstance(value, dict):
        raise AppError(msg, 400)
    return value


def require_str(
    data: Dict[str, Any],
    key: str,
    *,
    min_len: int = 1,
    max_len: Optional[int] = None,
    strip: bool = True,
    path: Optional[str] = None,
) -> str:
    v = data.get(key)
    if v is None:
        raise AppError(f"Missing field: {path or key}", 400)
    if not isinstance(v, str):
        raise AppError(f"Field '{path or key}' must be a string", 400)
    if strip:
        v = v.strip()
    if len(v) < min_len:
        raise AppError(f"Field '{path or key}' is too short", 400)
    if max_len is not None and len(v) > max_len:
        raise AppError(f"Field '{path or key}' is too long (max {max_len})", 400)
    return v


def optional_str(
    data: Dict[str, Any],
    key: str,
    *,
    strip: bool = True,
    path: Optional[str] = None,
) -> Optional[str]:
    v = data.get(key)
    if v is None:
        return None
    if not isinstance(v, str):
        raise AppError(f"Field '{path or key}' must be a string", 400)
    return v.strip() if strip else v


def require_int(
    data: Dict[str, Any],
    key: str,
    *,
    min_val: Optional[int] = None,
    max_val: Optional[int] = None,
    path: Optional[str] = None,
) -> int:
    v = data.get(key)
    if v is None:
        raise AppError(f"Missing field: {path or key}", 400)
    if not isinstance(v, int):
        raise AppError(f"Field '{path or key}' must be an integer", 400)
    if min_val is not None and v < min_val:
        raise AppError(f"Field '{path or key}' must be >= {min_val}", 400)
    if max_val is not None and v > max_val:
        raise AppError(f"Field '{path or key}' must be <= {max_val}", 400)
    return v


def require_list(
    data: Dict[str, Any],
    key: str,
    *,
    min_len: int = 0,
    path: Optional[str] = None,
) -> List[Any]:
    v = data.get(key)
    if v is None:
        raise AppError(f"Missing field: {path or key}", 400)
    if not isinstance(v, list):
        raise AppError(f"Field '{path or key}' must be a list", 400)
    if len(v) < min_len:
        raise AppError(f"Field '{path or key}' must have at least {min_len} item(s)", 400)
    return v


def require_int_list(
    value: Any,
    *,
    min_len: int = 0,
    min_val: Optional[int] = None,
    max_val: Optional[int] = None,
    path: str = "list",
) -> List[int]:
    if not isinstance(value, list):
        raise AppError(f"Field '{path}' must be a list", 400)
    if len(value) < min_len:
        raise AppError(f"Field '{path}' must have at least {min_len} item(s)", 400)

    out: List[int] = []
    for i, x in enumerate(value):
        if not isinstance(x, int):
            raise AppError(f"Field '{path}[{i}]' must be an integer", 400)
        if min_val is not None and x < min_val:
            raise AppError(f"Field '{path}[{i}]' must be >= {min_val}", 400)
        if max_val is not None and x > max_val:
            raise AppError(f"Field '{path}[{i}]' must be <= {max_val}", 400)
        out.append(x)
    return out
