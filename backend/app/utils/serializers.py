# app/utils/serializers.py

from datetime import date
from datetime import datetime
from datetime import time
from decimal import Decimal
from uuid import UUID

try:
    from bson import ObjectId
    from bson import json_util
except Exception:  # pragma: no cover - bson is optional outside Mongo installs
    ObjectId = None
    json_util = None


def serialize(value):
    if value is None:
        return None

    if isinstance(value, datetime):
        return value.isoformat()

    if isinstance(value, date):
        return value.isoformat()

    if isinstance(value, time):
        return value.isoformat()

    if isinstance(value, Decimal):
        return float(value)

    if isinstance(value, UUID):
        return str(value)

    if ObjectId is not None and isinstance(value, ObjectId):
        return str(value)

    if isinstance(value, bytes):
        return value.decode(
            "utf-8",
            errors="ignore",
        )

    if isinstance(value, list):
        return [serialize(v) for v in value]

    if isinstance(value, dict):
        return {
            k: serialize(v)
            for k, v in value.items()
        }

    if isinstance(value, (str, int, float, bool)):
        return value

    if json_util is not None:
        return json_util.loads(json_util.dumps(value))

    return str(value)


def serialize_rows(rows):
    return [
        {
            key: serialize(value)
            for key, value in row.items()
        }
        for row in rows
    ]
