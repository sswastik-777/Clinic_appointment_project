from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from datetime import date

from app.database import SessionLocal
from app.models.user import User
from app.models.doctor import Doctor
from app.schemas.auth import LoginRequest, RegisterRequest
from app.core.security import (
    verify_password,
    hash_password,
    create_access_token
)
from app.dependencies.roles import require_role

router = APIRouter()


@router.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):
    db = SessionLocal()

    db_user = db.query(User).filter(
        User.username == form_data.username
    ).first()

    db.close()

    # 🔒 If user not found, raise 401 with generic message
    if db_user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    # 🔒 Check if the user account is active
    if not db_user.is_active:
        raise HTTPException(
            status_code=403,
            detail="This account has been deactivated."
        )

    # 🔒 If password is incorrect, raise 401 with generic message
    if not verify_password(form_data.password, db_user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid username or password"
        )

    # UPDATED: Added doctor_id to the token payload
    token = create_access_token(
        data={
            "sub": db_user.username,
            "role": db_user.role,
            "doctor_id": db_user.doctor_id
        }
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "username": db_user.username,
        "role": db_user.role
    }


@router.post("/register")
def register(
    user: RegisterRequest,
    current_user=Depends(require_role(["Admin"]))
):
    db = SessionLocal()

    # 🔒 SECURITY: Admin can ONLY create Doctor or Receptionist accounts
    if user.role not in ["Doctor", "Receptionist"]:
        raise HTTPException(
            status_code=400,
            detail="Admin can only create Doctor or Receptionist accounts"
        )

    # 🔒 Duplicate Username Check
    existing_user = db.query(User).filter(
        User.username == user.username
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Username already exists"
        )

    # 🔒 Duplicate Email Check
    existing_email = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    # ✅ Step 1: Create the new user
    new_user = User(
        username=user.username,
        password_hash=hash_password(user.password),
        full_name=user.full_name,
        role=user.role,
        email=user.email,
        phone=user.phone
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # ✅ Step 2: If role is Doctor, also create a Doctor record
    doctor_id = None
    if user.role == "Doctor":
        new_doctor = Doctor(
            name=user.full_name,
            gender=user.gender or "",
            specialization=user.specialization or "General",
            department=user.department or "General",
            join_date=date.today(),
            experience=user.experience or 0
        )
        db.add(new_doctor)
        db.commit()
        db.refresh(new_doctor)
        
        # ✅ Step 3: Link the doctor_id back to the user
        new_user.doctor_id = new_doctor.doctor_id
        db.commit()
        db.refresh(new_user)
        
        doctor_id = new_doctor.doctor_id

    db.close()

    return {
        "message": "User Registered Successfully",
        "user_id": new_user.user_id,
        "doctor_id": doctor_id
    }