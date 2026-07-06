# app/engines/postgres/parser.py

class PostgresParser:
    def parse_rows(
        self,
        rows,
    ):
        return [
            dict(row)
            for row in rows
        ]