from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy import func

from app.database import SessionLocal
from app.models.appointment import Appointment
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.dependencies.roles import require_role
from app.schemas.report import DailyReport, DoctorReport, PatientReport

router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)

@router.get(
    "/daily",
    response_model=DailyReport
)
def daily_report(
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        today = date.today()

        total_appointments = db.query(Appointment).filter(
            Appointment.appointment_date == today
        ).count()

        scheduled = db.query(Appointment).filter(
            Appointment.appointment_date == today,
            Appointment.status == "Scheduled"
        ).count()

        completed = db.query(Appointment).filter(
            Appointment.appointment_date == today,
            Appointment.status == "Completed"
        ).count()

        cancelled = db.query(Appointment).filter(
            Appointment.appointment_date == today,
            Appointment.status == "Cancelled"
        ).count()

        response = DailyReport(
            total_appointments=total_appointments,
            scheduled=scheduled,
            completed=completed,
            cancelled=cancelled
        )

        return response
    finally:
        db.close()

@router.get(
    "/doctors",
    response_model=list[DoctorReport]
)
def doctor_report(
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        report = (
            db.query(
                Doctor.name.label("doctor_name"),
                func.count(Appointment.appointment_id).label("total_appointments")
            )
            .join(
                Appointment,
                Doctor.doctor_id == Appointment.doctor_id
            )
            .group_by(Doctor.name)
            .order_by(func.count(Appointment.appointment_id).desc())
            .all()
        )

        return report
    finally:
        db.close()

@router.get(
    "/patients",
    response_model=list[PatientReport]
)
def patient_report(
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        report = (
            db.query(
                Patient.full_name.label("patient_name"),
                func.count(Appointment.appointment_id).label("total_visits")
            )
            .join(
                Appointment,
                Patient.patient_id == Appointment.patient_id
            )
            .group_by(Patient.full_name)
            .order_by(func.count(Appointment.appointment_id).desc())
            .all()
        )

        return report
    finally:
        db.close()