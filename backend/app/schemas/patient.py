from datetime import date
from pydantic import BaseModel


class PatientCreate(BaseModel):
    full_name: str
    gender: str
    dob: date
    phone: str
    email: str | None = None
    address: str | None = None
    blood_group: str | None = None


class PatientResponse(BaseModel):
    patient_id: int
    full_name: str
    gender: str
    dob: date
    phone: str
    email: str | None = None
    address: str | None = None
    blood_group: str | None = None

    class Config:
        from_attributes = True


class PatientUpdate(BaseModel):
    full_name: str
    gender: str
    dob: date
    phone: str
    email: str | None = None
    address: str | None = None
    blood_group: str | None = None

class PatientBasicResponse(BaseModel):
    full_name: str
    gender: str | None = None
    phone: str | None = None
    email: str | None = None