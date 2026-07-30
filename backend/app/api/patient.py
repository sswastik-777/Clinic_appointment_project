from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.patient import Patient
from app.schemas.patient import PatientCreate, PatientResponse, PatientUpdate
from app.dependencies.roles import require_role

router = APIRouter(
    prefix="/patients",
    tags=["Patients"]
)


@router.post("/", response_model=PatientResponse)
def create_patient(
    patient: PatientCreate,
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        new_patient = Patient(
            full_name=patient.full_name,
            gender=patient.gender,
            dob=patient.dob,
            phone=patient.phone,
            email=patient.email,
            address=patient.address,
            blood_group=patient.blood_group
        )

        db.add(new_patient)
        db.commit()
        db.refresh(new_patient)

        return new_patient
    finally:
        db.close()


# ✅ SEARCH ROUTE MUST COME BEFORE /{patient_id}
@router.get("/search", response_model=list[PatientResponse])
def search_patients(
    name: str = Query(..., min_length=1),
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        patients = db.query(Patient).filter(
            Patient.full_name.ilike(f"%{name}%")
        ).all()
        return patients
    finally:
        db.close()


# ✅ PAGINATED GET ALL PATIENTS
@router.get("/", response_model=list[PatientResponse])
def get_all_patients(
    page: int = Query(1, ge=1, description="Page number starting from 1"),
    limit: int = Query(10, ge=1, le=100, description="Number of records per page"),
    current_user=Depends(require_role(["Admin", "Doctor", "Receptionist"]))
):
    db = SessionLocal()
    try:
        # Calculate offset (skip this many records)
        offset = (page - 1) * limit

        # Fetch patients with pagination
        patients = db.query(Patient).offset(offset).limit(limit).all()

        return patients
    finally:
        db.close()


@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient_by_id(
    patient_id: int,
    current_user=Depends(require_role(["Admin", "Doctor", "Receptionist"]))
):
    db = SessionLocal()
    try:
        patient = db.query(Patient).filter(
            Patient.patient_id == patient_id
        ).first()

        if patient is None:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        return patient
    finally:
        db.close()


@router.put("/{patient_id}", response_model=PatientResponse)
def update_patient(
    patient_id: int,
    patient: PatientUpdate,
    current_user=Depends(require_role(["Admin", "Receptionist"]))
):
    db = SessionLocal()
    try:
        db_patient = db.query(Patient).filter(
            Patient.patient_id == patient_id
        ).first()

        if db_patient is None:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        db_patient.full_name = patient.full_name
        db_patient.gender = patient.gender
        db_patient.dob = patient.dob
        db_patient.phone = patient.phone
        db_patient.email = patient.email
        db_patient.address = patient.address
        db_patient.blood_group = patient.blood_group

        db.commit()
        db.refresh(db_patient)

        return db_patient
    finally:
        db.close()


@router.delete("/{patient_id}")
def delete_patient(
    patient_id: int,
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()
    try:
        patient = db.query(Patient).filter(
            Patient.patient_id == patient_id
        ).first()

        if patient is None:
            raise HTTPException(
                status_code=404,
                detail="Patient not found"
            )

        db.delete(patient)
        db.commit()

        return {
            "message": "Patient deleted successfully"
        }
    finally:
        db.close()