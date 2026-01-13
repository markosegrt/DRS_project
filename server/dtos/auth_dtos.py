from dataclasses import dataclass


def _validate_password(pw: str) -> None:
    # bcrypt limit: 72 bytes (UTF-8)
    if len(pw.encode("utf-8")) > 72:
        raise ValueError("Password too long (bcrypt limit is 72 bytes). Use a shorter password.")


@dataclass
class RegisterDTO:
    first_name: str
    last_name: str
    email: str
    password: str
    birth_date: str
    gender: str
    country: str
    street: str
    street_number: str

    @staticmethod
    def from_json(data: dict) -> "RegisterDTO":
        required = ["first_name", "last_name", "email", "password",
                    "birth_date", "gender", "country", "street", "street_number"]
        for k in required:
            if k not in data or data[k] in (None, ""):
                raise ValueError(f"Missing field: {k}")

        pw = str(data["password"])
        _validate_password(pw)

        return RegisterDTO(
            first_name=str(data["first_name"]),
            last_name=str(data["last_name"]),
            email=str(data["email"]),
            password=pw,
            birth_date=str(data["birth_date"]),
            gender=str(data["gender"]),
            country=str(data["country"]),
            street=str(data["street"]),
            street_number=str(data["street_number"]),
        )


@dataclass
class LoginDTO:
    email: str
    password: str

    @staticmethod
    def from_json(data: dict) -> "LoginDTO":
        for k in ["email", "password"]:
            if k not in data or data[k] in (None, ""):
                raise ValueError(f"Missing field: {k}")

        pw = str(data["password"])
        _validate_password(pw)

        return LoginDTO(email=str(data["email"]), password=pw)
