from fastapi import APIRouter, Depends, HTTPException, Query
from datetime import date, time, datetime
from sqlalchemy.orm import Session, joinedload
from app.database import SessionLocal
from app.models.appointment import Appointment
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.dependencies.roles import require_role
from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
    AppointmentStatus
)

router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"]
)

@router.post("/", response_model=AppointmentResponse)
def create_appointment(
    appointment: AppointmentCreate,
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()

    try:
        # 1. VALIDATION: Check if appointment date is in the past
        if appointment.appointment_date < date.today():
            raise HTTPException(
                status_code=400,
                detail="Appointment date cannot be in the past"
            )

        # 2. VALIDATION: Convert string time to Python time and check clinic hours
        clinic_open = time(9, 0)     # 09:00 AM
        clinic_close = time(18, 0)   # 06:00 PM
        
        # Convert the string time from the request to a Python time object
        # Fix: Handle both "HH:MM" and "HH:MM:SS"
        time_str = appointment.appointment_time
        if len(time_str) == 5:
            time_str += ":00"
        appointment_time = datetime.strptime(time_str, "%H:%M:%S").time()

        if (
            appointment_time < clinic_open
            or appointment_time > clinic_close
        ):
            raise HTTPException(
                status_code=400,
                detail="Appointment time must be between 09:00 AM and 06:00 PM"
            )

        # 3. Check if Patient exists
        patient = db.query(Patient).filter(Patient.patient_id == appointment.patient_id).first()
        if patient is None:
            raise HTTPException(status_code=404, detail="Patient not found")

        # 4. Check if Doctor exists
        doctor = db.query(Doctor).filter(Doctor.doctor_id == appointment.doctor_id).first()
        if doctor is None:
            raise HTTPException(status_code=404, detail="Doctor not found")

        # 5. Check for Doctor Duplicate
        existing_doctor_appointment = db.query(Appointment).filter(
            Appointment.doctor_id == appointment.doctor_id,
            Appointment.appointment_date == appointment.appointment_date,
            Appointment.appointment_time == appointment.appointment_time
        ).first()

        if existing_doctor_appointment:
            raise HTTPException(status_code=400, detail="Doctor already has an appointment at this time")

        # 6. IMPROVED: Check for Patient Conflict (ignore Cancelled appointments)
        patient_conflict = db.query(Appointment).filter(
            Appointment.patient_id == appointment.patient_id,
            Appointment.appointment_date == appointment.appointment_date,
            Appointment.appointment_time == appointment.appointment_time,
            Appointment.status != "Cancelled"
        ).first()

        if patient_conflict:
            raise HTTPException(
                status_code=400,
                detail="Patient already has an appointment at this time"
            )

        # 7. Create the new appointment
        new_appointment = Appointment(
            patient_id=appointment.patient_id,
            doctor_id=appointment.doctor_id,
            appointment_date=appointment.appointment_date,
            appointment_time=appointment.appointment_time,
            status=AppointmentStatus.SCHEDULED
        )

        db.add(new_appointment)
        db.commit()
        db.refresh(new_appointment)

        # 8. Pre-load relationships while session is still open
        created_appointment = (
            db.query(Appointment)
            .filter(Appointment.appointment_id == new_appointment.appointment_id)
            .options(joinedload(Appointment.doctor), joinedload(Appointment.patient))
            .first()
        )

        return created_appointment

    finally:
        db.close()

@router.get("/", response_model=list[AppointmentResponse])
def get_all_appointments(
    doctor_id: int | None = Query(None, description="Filter by doctor ID"),
    patient_id: int | None = Query(None, description="Filter by patient ID"),
    status: str | None = Query(None, description="Filter by status (Scheduled, Completed, Cancelled)"),
    appointment_date: date | None = Query(None, description="Filter by appointment date"),
    page: int = Query(1, ge=1, description="Page number starting from 1"),
    limit: int = Query(10, ge=1, le=100, description="Number of records per page"),
    sort: str = Query("desc", description="Sort by date and time. Use 'asc' for oldest first, 'desc' for newest first."),
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        # Start building the query with joinedload for relationships
        query = db.query(Appointment).options(
            joinedload(Appointment.doctor),
            joinedload(Appointment.patient)
        )

        # Apply filters if provided
        if doctor_id:
            query = query.filter(Appointment.doctor_id == doctor_id)

        if patient_id:
            query = query.filter(Appointment.patient_id == patient_id)

        if status:
            query = query.filter(Appointment.status == status)

        if appointment_date:
            query = query.filter(Appointment.appointment_date == appointment_date)

        # Apply sorting
        if sort == "asc":
            query = query.order_by(
                Appointment.appointment_date.asc(),
                Appointment.appointment_time.asc()
            )
        else:
            query = query.order_by(
                Appointment.appointment_date.desc(),
                Appointment.appointment_time.desc()
            )

        # Apply pagination
        appointments = (
            query
            .offset((page - 1) * limit)
            .limit(limit)
            .all()
        )

        return appointments
    finally:
        db.close()

@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment(
    appointment_id: int,
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        appointment = (
            db.query(Appointment)
            .filter(Appointment.appointment_id == appointment_id)
            .options(
                joinedload(Appointment.doctor),
                joinedload(Appointment.patient)
            )
            .first()
        )

        if appointment is None:
            raise HTTPException(status_code=404, detail="Appointment not found")

        return appointment
    finally:
        db.close()

@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: int,
    appointment: AppointmentUpdate,
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        db_appointment = db.query(Appointment).filter(Appointment.appointment_id == appointment_id).first()

        if db_appointment is None:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # VALIDATION 1: Check if updated appointment date is in the past (only if date is provided)
        if appointment.appointment_date is not None:
            if appointment.appointment_date < date.today():
                raise HTTPException(
                    status_code=400,
                    detail="Appointment date cannot be in the past"
                )

        # VALIDATION 2: Check clinic hours only if time is provided
        if appointment.appointment_time is not None:
            clinic_open = time(9, 0)     # 09:00 AM
            clinic_close = time(18, 0)   # 06:00 PM

            # Convert the string time from the request to a Python time object
            time_str = appointment.appointment_time
            if len(time_str) == 5:
                time_str += ":00"
            appointment_time = datetime.strptime(time_str, "%H:%M:%S").time()

            if (
                appointment_time < clinic_open
                or appointment_time > clinic_close
            ):
                raise HTTPException(
                    status_code=400,
                    detail="Appointment time must be between 09:00 AM and 06:00 PM"
                )

        # VALIDATION 3: Check for Doctor Conflict (only if doctor_id, date, and time are provided)
        if (
            appointment.doctor_id is not None
            and appointment.appointment_date is not None
            and appointment.appointment_time is not None
        ):
            doctor_conflict = db.query(Appointment).filter(
                Appointment.doctor_id == appointment.doctor_id,
                Appointment.appointment_date == appointment.appointment_date,
                Appointment.appointment_time == appointment.appointment_time,
                Appointment.status != "Cancelled",
                Appointment.appointment_id != appointment_id
            ).first()

            if doctor_conflict:
                raise HTTPException(
                    status_code=400,
                    detail="Doctor already has an appointment at this time"
                )

        # VALIDATION 4: Check for Patient Conflict (only if patient_id, date, and time are provided)
        if (
            appointment.patient_id is not None
            and appointment.appointment_date is not None
            and appointment.appointment_time is not None
        ):
            patient_conflict = db.query(Appointment).filter(
                Appointment.patient_id == appointment.patient_id,
                Appointment.appointment_date == appointment.appointment_date,
                Appointment.appointment_time == appointment.appointment_time,
                Appointment.status != "Cancelled",
                Appointment.appointment_id != appointment_id
            ).first()

            if patient_conflict:
                raise HTTPException(
                    status_code=400,
                    detail="Patient already has an appointment at this time"
                )

        # VALIDATION 5: Prevent status change if appointment is already Completed or Cancelled
        if (
            appointment.status is not None
            and db_appointment.status in [AppointmentStatus.COMPLETED, AppointmentStatus.CANCELLED]
            and appointment.status != db_appointment.status
        ):
            raise HTTPException(
                status_code=400,
                detail=f"Cannot change status from {db_appointment.status}"
            )

        # Update fields
        if appointment.appointment_date is not None:
            db_appointment.appointment_date = appointment.appointment_date

        if appointment.appointment_time is not None:
            db_appointment.appointment_time = appointment.appointment_time
        
        # Only update status if it was sent
        if appointment.status is not None:
            db_appointment.status = appointment.status

        db.commit()
        db.refresh(db_appointment)

        # Load relationships before returning
        updated_appointment = (
            db.query(Appointment)
            .filter(Appointment.appointment_id == db_appointment.appointment_id)
            .options(joinedload(Appointment.doctor), joinedload(Appointment.patient))
            .first()
        )

        return updated_appointment
    finally:
        db.close()

@router.delete("/{appointment_id}")
def delete_appointment(
    appointment_id: int,
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        appointment = db.query(Appointment).filter(Appointment.appointment_id == appointment_id).first()

        if appointment is None:
            raise HTTPException(status_code=404, detail="Appointment not found")

        # VALIDATION: Completed appointments cannot be deleted
        if appointment.status == "Completed":
            raise HTTPException(
                status_code=400,
                detail="Completed appointments cannot be deleted"
            )

        db.delete(appointment)
        db.commit()

        return {"message": "Appointment deleted successfully"}
    finally:
        db.close()

@router.get("/doctor/{doctor_id}", response_model=list[AppointmentResponse])
def get_doctor_appointments(
    doctor_id: int,
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        appointments = (
            db.query(Appointment)
            .filter(Appointment.doctor_id == doctor_id)
            .options(joinedload(Appointment.doctor), joinedload(Appointment.patient))
            .all()
        )
        return appointments
    finally:
        db.close()

@router.get("/patient/{patient_id}", response_model=list[AppointmentResponse])
def get_patient_appointments(
    patient_id: int,
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        appointments = (
            db.query(Appointment)
            .filter(Appointment.patient_id == patient_id)
            .options(joinedload(Appointment.doctor), joinedload(Appointment.patient))
            .all()
        )
        return appointments
    finally:
        db.close()

@router.get("/date/{appointment_date}", response_model=list[AppointmentResponse])
def get_appointments_by_date(
    appointment_date: date,
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        appointments = (
            db.query(Appointment)
            .filter(Appointment.appointment_date == appointment_date)
            .options(joinedload(Appointment.doctor), joinedload(Appointment.patient))
            .all()
        )
        return appointments
    finally:
        db.close()