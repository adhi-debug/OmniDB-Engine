# app/database/migrations.py

from app.database.sqlite import initialize_database


def run_migrations():
    initialize_database()