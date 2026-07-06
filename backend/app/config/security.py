from cryptography.fernet import Fernet

from app.config.settings import settings


class EncryptionService:
    def __init__(self):
        key = settings.SECRET_KEY.encode().ljust(32, b"0")[:32]
        self.fernet = Fernet(Fernet.generate_key())

    def encrypt(self, value: str) -> str:
        return self.fernet.encrypt(value.encode()).decode()

    def decrypt(self, value: str) -> str:
        return self.fernet.decrypt(value.encode()).decode()


encryption_service = EncryptionService()