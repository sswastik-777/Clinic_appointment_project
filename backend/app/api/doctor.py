from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorResponse, DoctorUpdate
from app.dependencies.roles import require_role

router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)


@router.post("/", response_model=DoctorResponse)
def create_doctor(
    doctor: DoctorCreate,
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        new_doctor = Doctor(
            name=doctor.name,
            gender=doctor.gender,
            specialization=doctor.specialization,
            department=doctor.department,
            join_date=doctor.join_date,
            experience=doctor.experience
        )

        db.add(new_doctor)
        db.commit()
        db.refresh(new_doctor)

        return new_doctor
    finally:
        db.close()


# Search route must be placed before the /{doctor_id} route
@router.get("/search", response_model=list[DoctorResponse])
def search_doctors(
    name: str = Query(..., min_length=1),
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        doctors = db.query(Doctor).filter(
            Doctor.name.ilike(f"%{name}%")
        ).all()
        return doctors
    finally:
        db.close()


# Updated: Paginated and Filtered Get All Doctors
@router.get("/", response_model=list[DoctorResponse])
def get_all_doctors(
    department: str | None = Query(None, description="Filter by department name"),
    page: int = Query(1, ge=1, description="Page number starting from 1"),
    limit: int = Query(10, ge=1, le=100, description="Number of records per page"),
    current_user=Depends(require_role(["Admin", "Receptionist", "Doctor"]))
):
    db = SessionLocal()
    try:
        # Start the query
        query = db.query(Doctor)

        # Apply department filter if provided
        if department:
            query = query.filter(
                Doctor.department.ilike(f"%{department}%")
            )

        # Apply Pagination
        doctors = (
            query
            .offset((page - 1) * limit)
            .limit(limit)
            .all()
        )

        return doctors
    finally:
        db.close()


@router.get("/{doctor_id}", response_model=DoctorResponse)
def get_doctor_by_id(
    doctor_id: int,
    current_user=Depends(require_role(["Admin", "Doctor", "Receptionist"]))
):
    db = SessionLocal()
    try:
        doctor = db.query(Doctor).filter(
            Doctor.doctor_id == doctor_id
        ).first()

        if doctor is None:
            raise HTTPException(
                status_code=404,
                detail="Doctor not found"
            )

        return doctor
    finally:
        db.close()


@router.put("/{doctor_id}", response_model=DoctorResponse)
def update_doctor(
    doctor_id: int,
    doctor: DoctorUpdate,
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        db_doctor = db.query(Doctor).filter(
            Doctor.doctor_id == doctor_id
        ).first()

        if db_doctor is None:
            raise HTTPException(
                status_code=404,
                detail="Doctor not found"
            )

        db_doctor.name = doctor.name
        db_doctor.gender = doctor.gender
        db_doctor.specialization = doctor.specialization
        db_doctor.department = doctor.department
        db_doctor.join_date = doctor.join_date
        db_doctor.experience = doctor.experience

        db.commit()
        db.refresh(db_doctor)

        return db_doctor
    finally:
        db.close()


@router.delete("/{doctor_id}")
def delete_doctor(
    doctor_id: int,
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        doctor = db.query(Doctor).filter(
            Doctor.doctor_id == doctor_id
        ).first()

        if doctor is None:
            raise HTTPException(
                status_code=404,
                detail="Doctor not found"
            )

        db.delete(doctor)
        db.commit()

        return {
            "message": "Doctor deleted successfully"
        }
    finally:
        db.close()