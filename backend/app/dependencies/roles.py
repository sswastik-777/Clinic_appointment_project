from fastapi import Depends, HTTPException, status

from app.dependencies.auth import get_current_user


def require_role(allowed_roles: list):
    def role_checker(current_user=Depends(get_current_user)):

        # FIXED: Use dot notation because current_user is a SQLAlchemy User object
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access Denied"
            )

        return current_user

    return role_checker