# app/core/event_bus.py

from collections import defaultdict

from app.utils.logger import logger


class EventBus:
    def __init__(self):
        self.listeners = defaultdict(list)

    def subscribe(
        self,
        event_name: str,
        callback,
    ):
        self.listeners[event_name].append(
            callback
        )

        logger.info(
            f"Subscribed to event | {event_name}"
        )

    async def emit(
        self,
        event_name: str,
        payload=None,
    ):
        callbacks = self.listeners.get(
            event_name,
            []
        )

        logger.info(
            f"Event emitted | {event_name}"
        )

        for callback in callbacks:
            await callback(payload)


event_bus = EventBus()