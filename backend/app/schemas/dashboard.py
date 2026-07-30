from pydantic import BaseModel


class DashboardStats(BaseModel):
    total_doctors: int
    total_patients: int
    total_appointments: int
    today_appointments: int
    scheduled: int
    completed: int
    cancelled: int

class ReceptionistDashboardStats(BaseModel):
    today_appointments: int
    waiting_patients: int
    completed: int
    cancelled: int
    new_registrations_today: int

class DoctorDashboardStats(BaseModel):
    my_appointments_today: int
    completed_today: int
    upcoming_patients: int
    patient_list: list[str]