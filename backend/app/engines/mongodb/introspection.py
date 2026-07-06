# app/engines/mongodb/introspection.py

class MongoIntrospection:
    async def collections(
        self,
        database,
    ):
        return await database.list_collection_names()