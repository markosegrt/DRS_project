from dataclasses import dataclass
from typing import Optional

from dtos.validators import (
    require_dict,
    require_str,
    parse_date_iso,
    validate_enum,
    validate_https_url,
    raise_if_errors,
    ALLOWED_GENDERS,
    ALLOWED_ROLES,
)


@dataclass
class UpdateProfileDTO:
    first_name: str
    last_name: str
    birth_date: str
    gender: str
    country: str
    street: str
    street_number: str

    # avatar_url može biti None (obrisano), a flag govori da li je polje poslato u requestu
    avatar_url: Optional[str]
    avatar_url_provided: bool

    @staticmethod
    def from_json(data: dict) -> "UpdateProfileDTO":
        data = require_dict(data)
        errors = {}

        first_name = require_str("first_name", data.get("first_name"), errors, min_len=2, max_len=80)
        last_name = require_str("last_name", data.get("last_name"), errors, min_len=2, max_len=80)
        birth_date = require_str("birth_date", data.get("birth_date"), errors, min_len=10, max_len=10)
        gender = require_str("gender", data.get("gender"), errors, min_len=1, max_len=20)
        country = require_str("country", data.get("country"), errors, min_len=2, max_len=80)
        street = require_str("street", data.get("street"), errors, min_len=2, max_len=120)
        street_number = require_str("street_number", data.get("street_number"), errors, min_len=1, max_len=20)

        # Opcionalno: HTTPS URL slike profila
        avatar_url_provided = "avatar_url" in data
        avatar_url: Optional[str] = None

        if avatar_url_provided:
            raw = data.get("avatar_url")
            if raw is None:
                avatar_url = None
            else:
                val = str(raw).strip()
                if val == "":
                    # korisnik eksplicitno briše link
                    avatar_url = None
                else:
                    validate_https_url("avatar_url", val, errors)
                    avatar_url = val

        parse_date_iso("birth_date", birth_date, errors)
        validate_enum("gender", gender, ALLOWED_GENDERS, errors)

        raise_if_errors(errors)

        return UpdateProfileDTO(
            first_name=first_name,
            last_name=last_name,
            birth_date=birth_date,
            gender=gender,
            country=country,
            street=street,
            street_number=street_number,
            avatar_url=avatar_url,
            avatar_url_provided=avatar_url_provided,
        )


@dataclass
class ChangeRoleDTO:
    role: str

    @staticmethod
    def from_json(data: dict) -> "ChangeRoleDTO":
        data = require_dict(data)
        errors = {}

        role = require_str("role", data.get("role"), errors, min_len=1, max_len=20)
        validate_enum("role", role, ALLOWED_ROLES, errors)

        raise_if_errors(errors)

        return ChangeRoleDTO(role=role)
