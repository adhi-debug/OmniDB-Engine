# app/engines/mongodb/schema_inference.py

class MongoSchemaInference:
    async def infer(
        self,
        collection,
    ):
        sample = await (
            collection.find()
            .limit(100)
            .to_list(100)
        )

        fields = set()

        for document in sample:
            for key in document.keys():
                fields.add(key)

        return list(fields)