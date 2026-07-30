from fastapi import FastAPI, Depends
from app.database import Base, engine
import app.models
from app.api.doctor import router as doctor_router
from app.api.auth import router as auth_router
from app.dependencies.roles import require_role
from app.api.patient import router as patient_router
from app.api.appointment import router as appointment_router
from app.api.dashboard import router as dashboard_router
from app.api.report import router as report_router
from app.api.user import router as user_router
from app.database import SessionLocal
from app.services.dashboard import (
    get_admin_dashboard_stats,
    get_receptionist_dashboard_stats,
    get_doctor_dashboard_stats
)
from app.schemas.dashboard import DoctorDashboardStats


app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(doctor_router)
app.include_router(patient_router)
app.include_router(appointment_router)
app.include_router(dashboard_router)
app.include_router(report_router)
app.include_router(user_router)

@app.get("/")
def home():
    return {"message": "Backend Running"}


@app.get("/dashboard")
def dashboard(
    current_user=Depends(require_role(["Admin"]))
):
    # Fixed: Use dot notation
    return {
        "message": f"Welcome {current_user.username}",
        "role": current_user.role
    }


@app.get("/admin/dashboard")
def admin_dashboard(
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()

    try:
        return get_admin_dashboard_stats(db)

    finally:
        db.close()


@app.get(
    "/doctor/dashboard",
    response_model=DoctorDashboardStats
)
def doctor_dashboard(
    current_user=Depends(require_role(["Doctor"]))
):
    db = SessionLocal()

    try:
        # FIXED: Pass the full current_user object (not just username)
        return get_doctor_dashboard_stats(
            db,
            current_user
        )

    finally:
        db.close()


@app.get("/receptionist/dashboard")
def receptionist_dashboard(
    current_user=Depends(require_role(["Receptionist"]))
):
    db = SessionLocal()

    try:
        return get_receptionist_dashboard_stats(db)

    finally:
        db.close()