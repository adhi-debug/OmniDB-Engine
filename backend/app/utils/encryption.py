# app/utils/encryption.py

import base64
import hashlib

from cryptography.fernet import Fernet

SECRET = "OMNIDB_ENGINE_SECRET_KEY"


class EncryptionManager:
    def __init__(self, secret: str = SECRET):
        self.secret = secret
        self.fernet = Fernet(self._generate_key())

    def _generate_key(self) -> bytes:
        digest = hashlib.sha256(
            self.secret.encode()
        ).digest()

        return base64.urlsafe_b64encode(digest)

    def encrypt(self, value: str) -> str:
        encrypted = self.fernet.encrypt(
            value.encode()
        )

        return encrypted.decode()

    def decrypt(self, value: str) -> str:
        decrypted = self.fernet.decrypt(
            value.encode()
        )

        return decrypted.decode()


encryption_manager = EncryptionManager()