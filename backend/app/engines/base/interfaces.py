# app/engines/base/interfaces.py

from abc import ABC
from abc import abstractmethod


class BaseConnector(ABC):
    @abstractmethod
    async def connect(self):
        pass

    @abstractmethod
    async def disconnect(self):
        pass

    @abstractmethod
    async def health(self):
        pass


class BaseIntrospector(ABC):
    @abstractmethod
    async def introspect(self):
        pass


class BaseParser(ABC):
    @abstractmethod
    def parse(self, raw_data):
        pass