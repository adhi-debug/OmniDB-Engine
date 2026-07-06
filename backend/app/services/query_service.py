import asyncpg
from motor.motor_asyncio import AsyncIOMotorClient
import yaml
import re
from bson import ObjectId
from datetime import datetime

from app.config.settings import settings
from app.schemas.query import (
    QueryRequest,
    QueryResponse,
)
from app.utils.logger import logger
from app.utils.serializers import serialize_rows
from app.utils.timers import timer
from app.utils.validators import validate_query


class QueryService:
    @staticmethod
    def operation_name(query: str) -> str:
        match = re.match(r"^\s*(?:--[^\n]*\n\s*)*([a-zA-Z]+)", query)
        return match.group(1).upper() if match else "QUERY"

    @staticmethod
    def returns_rows(query: str) -> bool:
        operation = QueryService.operation_name(query)
        if operation in {"SELECT", "WITH", "SHOW", "EXPLAIN", "PRAGMA", "VALUES"}:
            return True
        return bool(re.search(r"\bRETURNING\b", query, re.IGNORECASE))

    @staticmethod
    def count_from_status(status: str) -> int:
        numbers = [int(part) for part in status.split() if part.isdigit()]
        return numbers[-1] if numbers else 0

    @staticmethod
    def split_top_level_args(args: str) -> list[str]:
        parts = []
        current = ""
        depth = 0
        in_single_quote = False
        in_double_quote = False

        for char in args:
            if char == "'" and not in_double_quote:
                in_single_quote = not in_single_quote
            elif char == '"' and not in_single_quote:
                in_double_quote = not in_double_quote
            elif not in_single_quote and not in_double_quote:
                if char in "([{":
                    depth += 1
                elif char in ")]}":
                    depth -= 1
                elif char == "," and depth == 0:
                    if current.strip():
                        parts.append(current.strip())
                    current = ""
                    continue

            current += char

        if current.strip():
            parts.append(current.strip())

        return parts

    @staticmethod
    def parse_mongo_arg(args_str: str):
        if not args_str.strip():
            return None

        s = args_str.strip()

        def oid_helper(id_str):
            return ObjectId(id_str)

        def isodate_helper(date_str):
            date_str = date_str.strip("'\"")
            try:
                return datetime.fromisoformat(date_str.replace("Z", "+00:00"))
            except ValueError:
                return datetime.strptime(date_str, "%Y-%m-%d")

        safe_dict = {
            "ObjectId": oid_helper,
            "ISODate": isodate_helper,
            "datetime": datetime,
            "true": True,
            "false": False,
            "null": None,
        }

        if "__" in s:
            raise ValueError("Dangerous query syntax blocked")

        try:
            return eval(s, {"__builtins__": None}, safe_dict)
        except Exception:
            # Fall back to yaml.safe_load
            try:
                args_str_clean = re.sub(r"ISODate\(([^)]+)\)", r"\1", args_str)
                args_str_clean = re.sub(r"ObjectId\(([^)]+)\)", r"\1", args_str_clean)
                return yaml.safe_load(args_str_clean)
            except Exception as e:
                raise ValueError(f"Failed to parse MongoDB query arguments: {str(e)}")

    @staticmethod
    def split_statements(query: str) -> list[str]:
        """Split PostgreSQL statements without breaking quoted function bodies."""
        statements = []
        current = ""
        in_single_quote = False
        in_double_quote = False
        in_line_comment = False
        in_block_comment = False
        dollar_tag = None
        i = 0

        while i < len(query):
            char = query[i]
            next_char = query[i + 1] if i + 1 < len(query) else ""

            if in_line_comment:
                current += char
                if char == "\n":
                    in_line_comment = False
                i += 1
                continue

            if in_block_comment:
                current += char
                if char == "*" and next_char == "/":
                    current += next_char
                    in_block_comment = False
                    i += 2
                    continue
                i += 1
                continue

            if dollar_tag:
                if query.startswith(dollar_tag, i):
                    current += dollar_tag
                    i += len(dollar_tag)
                    dollar_tag = None
                else:
                    current += char
                    i += 1
                continue

            if not in_single_quote and not in_double_quote:
                if char == "-" and next_char == "-":
                    current += "--"
                    in_line_comment = True
                    i += 2
                    continue
                if char == "/" and next_char == "*":
                    current += "/*"
                    in_block_comment = True
                    i += 2
                    continue
                if char == "$":
                    match = re.match(r"\$[A-Za-z_][A-Za-z0-9_]*\$|\$\$", query[i:])
                    if match:
                        dollar_tag = match.group(0)
                        current += dollar_tag
                        i += len(dollar_tag)
                        continue

            if char == "'" and not in_double_quote:
                if in_single_quote and next_char == "'":
                    current += "''"
                    i += 2
                    continue
                in_single_quote = not in_single_quote
            elif char == '"' and not in_single_quote:
                if in_double_quote and next_char == '"':
                    current += '""'
                    i += 2
                    continue
                in_double_quote = not in_double_quote
            elif char == ";" and not in_single_quote and not in_double_quote:
                stmt = current.strip()
                if stmt:
                    statements.append(stmt)
                current = ""
                i += 1
                continue

            current += char
            i += 1

        stmt = current.strip()
        if stmt:
            statements.append(stmt)

        return statements

    async def execute(
        self,
        payload: QueryRequest,
    ) -> QueryResponse:
        engine_type = payload.engine.lower()
        
        # Split statements for SQL engines
        statements = []
        if engine_type == "postgres":
            statements = self.split_statements(payload.query)
        else:
            statements = [payload.query]
        
        # Determine which statement to execute
        stmt_index = payload.statement_index if payload.statement_index is not None else len(statements) - 1
        if stmt_index >= len(statements):
            stmt_index = len(statements) - 1
        if stmt_index < 0:
            stmt_index = 0
        
        query_to_execute = statements[stmt_index]

        if engine_type == "postgres":
            if not validate_query(query_to_execute):
                return QueryResponse(
                    success=False,
                    execution_time_ms=0,
                    rows=[],
                    row_count=0,
                    error="Unsafe query blocked",
                )

        try:
            with timer() as elapsed:
                rows = []
                row_count = 0
                operation_name = self.operation_name(query_to_execute)
                message = f"{operation_name} completed"
                if engine_type == "postgres":
                    connection = await asyncpg.connect(payload.connection_string)
                    try:
                        if self.returns_rows(query_to_execute):
                            db_rows = await connection.fetch(query_to_execute)
                            parsed_rows = [
                                dict(row)
                                for row in db_rows[: settings.MAX_QUERY_ROWS]
                            ]
                            rows = serialize_rows(parsed_rows)
                            row_count = len(rows)
                            message = f"{operation_name} returned {row_count} row(s)"
                        else:
                            status = await connection.execute(query_to_execute)
                            row_count = self.count_from_status(status)
                            rows = [{
                                "operation": operation_name,
                                "status": status or "Command completed successfully",
                                "rows_affected": row_count,
                            }]
                            message = status or f"{operation_name} completed"
                    finally:
                        await connection.close()

                elif engine_type == "mongodb":
                    conn_str = payload.connection_string
                    if not conn_str.startswith("mongodb://") and not conn_str.startswith("mongodb+srv://"):
                        conn_str = f"mongodb://{conn_str}"

                    db_name = "admin"
                    match_db = re.search(r"/([^/?]+)(?:\?|$)", conn_str)
                    if match_db:
                        db_name = match_db.group(1)

                    client = AsyncIOMotorClient(conn_str)
                    database = client[db_name]

                    match_query = re.match(r"^db\.(\w+)\.(\w+)\(([\s\S]*)\)\s*$", query_to_execute.strip())
                    if not match_query:
                        raise ValueError("Invalid MongoDB query format. Expected: db.collection.operation(...)")

                    collection_name, operation, args_str = match_query.groups()

                    arg_parts = self.split_top_level_args(args_str)
                    args = [self.parse_mongo_arg(p) for p in arg_parts] if arg_parts else []

                    if operation == "aggregate":
                        pipeline = args[0] if len(args) > 0 and isinstance(args[0], list) else []
                        cursor = database[collection_name].aggregate(pipeline)
                        db_rows = await cursor.to_list(length=settings.MAX_QUERY_ROWS)
                        rows = serialize_rows(db_rows)
                    elif operation == "find":
                        filt = args[0] if len(args) > 0 and isinstance(args[0], dict) else {}
                        projection = args[1] if len(args) > 1 and isinstance(args[1], dict) else None
                        cursor = database[collection_name].find(filt, projection)
                        db_rows = await cursor.to_list(length=settings.MAX_QUERY_ROWS)
                        rows = serialize_rows(db_rows)
                    elif operation in ("count", "countDocuments"):
                        filt = args[0] if len(args) > 0 and isinstance(args[0], dict) else {}
                        count = await database[collection_name].count_documents(filt)
                        rows = [{"count": count}]
                    elif operation == "insertOne":
                        doc = args[0] if len(args) > 0 and isinstance(args[0], dict) else {}
                        if not doc:
                            raise ValueError("insertOne expects a document object")
                        result = await database[collection_name].insert_one(doc)
                        rows = [{"inserted_id": str(result.inserted_id), "acknowledged": result.acknowledged}]
                    elif operation == "insertMany":
                        docs = args[0] if len(args) > 0 and isinstance(args[0], list) else []
                        if not docs:
                            raise ValueError("insertMany expects an array of document objects")
                        result = await database[collection_name].insert_many(docs)
                        rows = [
                            {
                                "inserted_count": len(result.inserted_ids),
                                "inserted_ids": [str(item) for item in result.inserted_ids],
                            }
                        ]
                    elif operation in ("updateOne", "updateMany"):
                        if len(args) < 2:
                            raise ValueError(f"{operation} expects filter and update objects")
                        filt = args[0]
                        update = args[1]
                        if not isinstance(filt, dict) or not isinstance(update, dict):
                            raise ValueError(f"{operation} expects filter and update objects")
                        if operation == "updateOne":
                            result = await database[collection_name].update_one(filt, update)
                        else:
                            result = await database[collection_name].update_many(filt, update)
                        rows = [
                            {
                                "matched_count": result.matched_count,
                                "modified_count": result.modified_count,
                                "acknowledged": result.acknowledged,
                            }
                        ]
                    elif operation in ("deleteOne", "deleteMany"):
                        filt = args[0] if len(args) > 0 and isinstance(args[0], dict) else {}
                        if operation == "deleteOne":
                            result = await database[collection_name].delete_one(filt)
                        else:
                            result = await database[collection_name].delete_many(filt)
                        rows = [{"deleted_count": result.deleted_count, "acknowledged": result.acknowledged}]
                    else:
                        raise ValueError(f"Unsupported MongoDB operation: {operation}")

                    client.close()
                    row_count = len(rows)
                    operation_name = operation
                    message = f"{operation} completed"

                else:
                    raise ValueError(f"Unsupported engine type: {payload.engine}")

            logger.info(
                f"Query executed successfully | {payload.engine} | rows={len(rows)} | stmt={stmt_index + 1}/{len(statements)}"
            )

            return QueryResponse(
                success=True,
                execution_time_ms=elapsed(),
                rows=rows,
                row_count=row_count,
                operation=operation_name,
                message=message,
            )

        except Exception as exc:
            logger.error(f"Query failed | {payload.engine} | {str(exc)}")

            return QueryResponse(
                success=False,
                execution_time_ms=0,
                rows=[],
                row_count=0,
                error=str(exc),
            )


query_service = QueryService()
