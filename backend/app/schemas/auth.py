from enum import Enum
from pydantic import BaseModel
from typing import Optional


class UserRole(str, Enum):
    ADMIN = "Admin"
    DOCTOR = "Doctor"
    RECEPTIONIST = "Receptionist"


class LoginRequest(BaseModel):
    username: str
    password: str


class RegisterRequest(BaseModel):
    username: str
    password: str
    full_name: str
    role: UserRole
    email: str
    phone: str
    # Optional Doctor fields (only sent if role is Doctor)
    gender: Optional[str] = None
    specialization: Optional[str] = None
    department: Optional[str] = None
    experience: Optional[int] = 0