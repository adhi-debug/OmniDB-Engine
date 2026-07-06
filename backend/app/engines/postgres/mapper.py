# app/engines/postgres/mapper.py

class PostgresMapper:
    def table_node(
        self,
        table,
        columns,
    ):
        return {
            "id": table,
            "label": table,
            "columns": columns,
        }