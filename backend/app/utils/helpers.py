# app/utils/helpers.py

import secrets
from datetime import datetime
from uuid import uuid4


def generate_id(prefix: str = "id") -> str:
    return f"{prefix}_{uuid4().hex}"


def utc_now():
    return datetime.utcnow()


def generate_token(length: int = 32) -> str:
    return secrets.token_hex(length)


def safe_int(value, default=0):
    try:
        return int(value)

    except Exception:
        return default


def safe_float(value, default=0.0):
    try:
        return float(value)

    except Exception:
        return default


def chunk_list(items, size):
    for i in range(0, len(items), size):
        yield items[i : i + size]


def flatten_dict(
    data,
    parent_key="",
    separator=".",
):
    items = []

    for key, value in data.items():
        new_key = (
            f"{parent_key}{separator}{key}"
            if parent_key
            else key
        )

        if isinstance(value, dict):
            items.extend(
                flatten_dict(
                    value,
                    new_key,
                    separator,
                ).items()
            )

        else:
            items.append((new_key, value))

    return dict(items)