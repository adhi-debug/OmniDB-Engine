# app/utils/validators.py

import ipaddress
import re


SAFE_QUERY_PATTERN = re.compile(
    r"^[\s\S]+$",
    re.IGNORECASE,
)

BLOCKED_SQL_PATTERNS = [
    r"DROP\s+DATABASE",
    r"TRUNCATE\s+DATABASE",
    r"SHUTDOWN",
]


def validate_hostname(host: str) -> bool:
    if not host:
        return False

    if host == "localhost":
        return True

    try:
        ipaddress.ip_address(host)
        return True

    except ValueError:
        return bool(
            re.match(
                r"^[a-zA-Z0-9.-]+$",
                host,
            )
        )


def validate_port(port: int) -> bool:
    return 1 <= port <= 65535


def validate_query(query: str) -> bool:
    if not query:
        return False

    upper_query = query.upper()

    for pattern in BLOCKED_SQL_PATTERNS:
        if re.search(pattern, upper_query):
            return False

    return bool(
        SAFE_QUERY_PATTERN.match(query)
    )


def sanitize_identifier(value: str) -> str:
    return re.sub(
        r"[^a-zA-Z0-9_]",
        "",
        value,
    )