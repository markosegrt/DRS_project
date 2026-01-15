# server/dtos/auth_dtos.py
from dataclasses import dataclass

from dtos.validators import (
    ValidationError,
    require_dict,
    require_str,
    validate_email,
    validate_password,
    parse_date_iso,
    validate_enum,
    raise_if_errors,
    ALLOWED_GENDERS,
)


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
        data = require_dict(data)
        errors = {}

        first_name = require_str("first_name", data.get("first_name"), errors, min_len=2, max_len=80)
        last_name = require_str("last_name", data.get("last_name"), errors, min_len=2, max_len=80)
        email = require_str("email", data.get("email"), errors, min_len=5, max_len=120, lower=True)
        password = require_str("password", data.get("password"), errors, min_len=8, max_len=200, strip=False)

        birth_date = require_str("birth_date", data.get("birth_date"), errors, min_len=10, max_len=10)
        gender = require_str("gender", data.get("gender"), errors, min_len=1, max_len=20)
        country = require_str("country", data.get("country"), errors, min_len=2, max_len=80)
        street = require_str("street", data.get("street"), errors, min_len=2, max_len=120)
        street_number = require_str("street_number", data.get("street_number"), errors, min_len=1, max_len=20)

        validate_email("email", email, errors)
        validate_password("password", password, errors, min_len=8)
        parse_date_iso("birth_date", birth_date, errors)
        validate_enum("gender", gender, ALLOWED_GENDERS, errors)

        raise_if_errors(errors)

        return RegisterDTO(
            first_name=first_name,
            last_name=last_name,
            email=email,
            password=password,
            birth_date=birth_date,
            gender=gender,
            country=country,
            street=street,
            street_number=street_number,
        )


@dataclass
class LoginDTO:
    email: str
    password: str

    @staticmethod
    def from_json(data: dict) -> "LoginDTO":
        data = require_dict(data)
        errors = {}

        email = require_str("email", data.get("email"), errors, min_len=5, max_len=120, lower=True)
        password = require_str("password", data.get("password"), errors, min_len=1, max_len=200, strip=False)

        validate_email("email", email, errors)
        validate_password("password", password, errors, min_len=1)  # login ne mora forsirati 8, ali možeš

        raise_if_errors(errors)

        return LoginDTO(email=email, password=password)
