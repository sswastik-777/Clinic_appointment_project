from datetime import date

from pydantic import BaseModel


class DoctorCreate(BaseModel):
    name: str
    gender: str
    specialization: str
    department: str
    join_date: date
    experience: int


class DoctorResponse(BaseModel):
    doctor_id: int
    name: str
    gender: str
    specialization: str
    department: str
    join_date: date
    experience: int

    class Config:
        from_attributes = True

class DoctorUpdate(BaseModel):
    name: str
    gender: str
    specialization: str
    department: str
    join_date: date
    experience: int

class DoctorBasicResponse(BaseModel):
    doctor_id: int
    name: str

    model_config = {
        "from_attributes": True
    }