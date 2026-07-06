# app/engines/mongodb/mapper.py

class MongoMapper:
    def collection_node(
        self,
        collection,
        fields,
    ):
        return {
            "id": collection,
            "label": collection,
            "fields": fields,
        }