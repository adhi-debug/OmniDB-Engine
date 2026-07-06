# app/engines/base/types.py

from enum import Enum


class DatabaseEngine(str, Enum):
    POSTGRES = "postgres"
    MONGODB = "mongodb"