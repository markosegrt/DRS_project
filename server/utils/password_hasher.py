from passlib.hash import bcrypt


class PasswordHasher:
    def hash(self, plain: str) -> str:
        plain = str(plain)
        return bcrypt.hash(plain)

    def verify(self, plain: str, hashed: str) -> bool:
        plain = str(plain)
        return bcrypt.verify(plain, hashed)
