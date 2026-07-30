from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional

from app.database import SessionLocal
from app.models.user import User
from app.dependencies.roles import require_role

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


@router.get("/")
def get_users_by_role(
    role: Optional[str] = Query(None, description="Filter by role: Doctor, Receptionist"),
    current_user=Depends(require_role(["Admin"]))
):
    """List all users, optionally filtered by role. Admin only."""
    db = SessionLocal()
    try:
        query = db.query(User)
        if role:
            query = query.filter(User.role == role)
        users = query.all()
        return [
            {
                "user_id": u.user_id,
                "username": u.username,
                "full_name": u.full_name,
                "role": u.role,
                "email": u.email,
                "phone": u.phone,
                "is_active": u.is_active,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ]
    finally:
        db.close()


@router.get("/{user_id}")
def get_user_by_id(
    user_id: int,
    current_user=Depends(require_role(["Admin"]))
):
    """Get a single user by ID. Admin only."""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        return {
            "user_id": user.user_id,
            "username": user.username,
            "full_name": user.full_name,
            "role": user.role,
            "email": user.email,
            "phone": user.phone,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        }
    finally:
        db.close()


@router.put("/{user_id}")
def update_user(
    user_id: int,
    body: dict,
    current_user=Depends(require_role(["Admin"]))
):
    """Update a user's full_name, email, phone. Admin only."""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if "full_name" in body:
            user.full_name = body["full_name"]
        if "email" in body:
            # Check email uniqueness (excluding current user)
            existing = db.query(User).filter(
                User.email == body["email"],
                User.user_id != user_id
            ).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email already exists")
            user.email = body["email"]
        if "phone" in body:
            user.phone = body["phone"]

        db.commit()
        db.refresh(user)

        return {
            "user_id": user.user_id,
            "username": user.username,
            "full_name": user.full_name,
            "role": user.role,
            "email": user.email,
            "phone": user.phone,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        }
    finally:
        db.close()


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    current_user=Depends(require_role(["Admin"]))
):
    """Delete a user account. Admin only. Cannot delete Admin accounts."""
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        if user.role == "Admin":
            raise HTTPException(
                status_code=403,
                detail="Cannot delete Admin accounts"
            )

        db.delete(user)
        db.commit()
        return {"message": f"User '{user.username}' deleted successfully"}
    finally:
        db.close()
