from datetime import date  # <-- ADD THIS IMPORT
from sqlalchemy import func

from app.models.doctor import Doctor
from app.models.patient import Patient
from app.models.appointment import Appointment
from app.schemas.dashboard import (
    DashboardStats,
    ReceptionistDashboardStats,
    DoctorDashboardStats
)


def get_admin_dashboard_stats(db):
    today = func.current_date()

    return DashboardStats(
        total_doctors=db.query(Doctor).count(),
        total_patients=db.query(Patient).count(),
        total_appointments=db.query(Appointment).count(),
        today_appointments=db.query(Appointment).filter(
            Appointment.appointment_date == today
        ).count(),
        scheduled=db.query(Appointment).filter(
            Appointment.status == "Scheduled"
        ).count(),
        completed=db.query(Appointment).filter(
            Appointment.status == "Completed"
        ).count(),
        cancelled=db.query(Appointment).filter(
            Appointment.status == "Cancelled"
        ).count(),
    )


def get_receptionist_dashboard_stats(db):
    today = func.current_date()

    today_appointments = db.query(Appointment).filter(
        Appointment.appointment_date == today
    ).count()

    waiting_patients = db.query(Appointment).filter(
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

    new_registrations_today = 0

    return ReceptionistDashboardStats(
        today_appointments=today_appointments,
        waiting_patients=waiting_patients,
        completed=completed,
        cancelled=cancelled,
        new_registrations_today=new_registrations_today
    )


def get_doctor_dashboard_stats(db, current_user):
    # 🔥 CRITICAL FIX: Use Python date to match your local server date
    today = date.today()  

    doctor_id = current_user.doctor_id

    if not doctor_id:
        return DoctorDashboardStats(
            my_appointments_today=0,
            completed_today=0,
            upcoming_patients=0,
            patient_list=[]
        )

    my_appointments_today = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_id,
        Appointment.appointment_date == today
    ).count()

    completed_today = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_id,
        Appointment.appointment_date == today,
        Appointment.status == "Completed"
    ).count()

    upcoming_patients = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_id,
        Appointment.appointment_date == today,
        Appointment.status == "Scheduled"
    ).count()

    patient_list = (
        db.query(Patient.full_name)
        .join(
            Appointment,
            Patient.patient_id == Appointment.patient_id
        )
        .filter(
            Appointment.doctor_id == doctor_id,
            Appointment.appointment_date == today
        )
        .distinct()
        .all()
    )

    return DoctorDashboardStats(
        my_appointments_today=my_appointments_today,
        completed_today=completed_today,
        upcoming_patients=upcoming_patients,
        patient_list=[patient.full_name for patient in patient_list]
    )