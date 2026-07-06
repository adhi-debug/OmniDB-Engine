# app/engines/mongodb/parser.py

class MongoParser:
    def parse_documents(
        self,
        documents,
    ):
        return [
            dict(doc)
            for doc in documents
        ]