from pydantic import BaseModel


class DailyReport(BaseModel):
    total_appointments: int
    scheduled: int
    completed: int
    cancelled: int

class DoctorReport(BaseModel):
    doctor_name: str
    total_appointments: int

class PatientReport(BaseModel):
    patient_name: str
    total_visits: int