from dataclasses import dataclass


@dataclass
class UpdateProfileDTO:
    first_name: str
    last_name: str
    birth_date: str
    gender: str
    country: str
    street: str
    street_number: str

    @staticmethod
    def from_json(data: dict) -> "UpdateProfileDTO":
        required = ["first_name","last_name","birth_date","gender","country","street","street_number"]
        for k in required:
            if k not in data or data[k] in (None, ""):
                raise ValueError(f"Missing field: {k}")
        return UpdateProfileDTO(**{k: data[k] for k in required})


@dataclass
class ChangeRoleDTO:
    role: str

    @staticmethod
    def from_json(data: dict) -> "ChangeRoleDTO":
        if "role" not in data or data["role"] in (None, ""):
            raise ValueError("Missing field: role")
        return ChangeRoleDTO(role=str(data["role"]))
