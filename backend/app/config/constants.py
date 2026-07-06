SUPPORTED_DATABASES = [
    "postgresql",
    "mongodb",
]

DEFAULT_PORTS = {
    "postgresql": 5432,
    "mongodb": 27017,
}

QUERY_STATUS = {
    "SUCCESS": "success",
    "FAILED": "failed",
    "RUNNING": "running",
    "CANCELLED": "cancelled",
}