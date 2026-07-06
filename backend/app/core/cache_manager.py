# app/core/cache_manager.py

from app.utils.logger import logger


class CacheManager:
    def __init__(self):
        self.cache = {}

    async def set(
        self,
        key: str,
        value,
    ):
        self.cache[key] = value

        logger.info(
            f"Cache set | {key}"
        )

    async def get(
        self,
        key: str,
    ):
        return self.cache.get(key)

    async def delete(
        self,
        key: str,
    ):
        if key in self.cache:
            del self.cache[key]

            logger.info(
                f"Cache deleted | {key}"
            )

    async def clear(self):
        self.cache.clear()

        logger.info(
            "Cache cleared"
        )


cache_manager = CacheManager()