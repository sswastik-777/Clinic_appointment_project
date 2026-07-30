from datetime import datetime
from typing import Optional

from sqlalchemy import Boolean, DateTime, Integer, String, Column, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship  # <-- Added relationship here

from app.database import Base


class User(Base):
    __tablename__ = "users"

    user_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    username: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    full_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    role: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    # Foreign Key linking to doctors table (only for Doctor users)
    doctor_id = Column(
        Integer,
        ForeignKey("doctors.doctor_id"),
        nullable=True
    )

    # NEW RELATIONSHIP: Links the User to the Doctor model
    doctor = relationship(
        "Doctor",
        back_populates="user"
    )

    email: Mapped[Optional[str]] = mapped_column(
        String(100),
        unique=True,
        nullable=True
    )

    phone: Mapped[Optional[str]] = mapped_column(
        String(15),
        nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )