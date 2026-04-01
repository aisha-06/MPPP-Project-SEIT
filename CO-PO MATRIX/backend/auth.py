"""
auth.py — JWT token creation and verification utilities.

Uses python-jose to sign and verify tokens.
"""

import os
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

load_dotenv()

SECRET_KEY  = os.getenv("JWT_SECRET_KEY", "fallback-secret-change-me")
ALGORITHM   = os.getenv("JWT_ALGORITHM", "HS256")
EXPIRE_MINS = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))  # 24h default

# HTTP Bearer scheme — extracts "Authorization: Bearer <token>"
bearer_scheme = HTTPBearer()


def create_access_token(user_id: int) -> str:
    """
    Create a signed JWT containing the user's id.
    Expires after JWT_EXPIRE_MINUTES (default 24 hours).
    """
    payload = {
        "sub": str(user_id),
        "exp": datetime.now(timezone.utc) + timedelta(minutes=EXPIRE_MINS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(token: str) -> int:
    """
    Decode and verify a JWT token.
    Returns the user_id (int) stored in the 'sub' claim.
    Raises HTTPException 401 if invalid or expired.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise ValueError("Missing sub claim")
        return int(user_id)
    except JWTError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid or expired token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_user_id(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> int:
    """
    FastAPI dependency — extracts and validates the Bearer token
    from the Authorization header. Returns the authenticated user's id.
    """
    return verify_token(credentials.credentials)
