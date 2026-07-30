from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.doctor import Doctor
from app.models.patient import Patient
from app.models.appointment import Appointment
from app.schemas.dashboard import DashboardStats
from app.dependencies.roles import require_role


from app.services.dashboard import get_admin_dashboard_stats

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get(
    "/stats",
    response_model=DashboardStats
)
def get_dashboard_stats(
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()

    try:
        return get_admin_dashboard_stats(db)

    finally:
        db.close()