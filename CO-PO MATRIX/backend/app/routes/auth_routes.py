import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from auth import create_access_token
from email_service import send_welcome_email
from otp_service import is_twilio_enabled, send_and_store_otp, verify_otp

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


class SignupRequest(BaseModel):
  name: str
  email: EmailStr
  phone: str
  password: str

  @field_validator("password")
  @classmethod
  def password_strength(cls, value: str) -> str:
    if len(value) < 6:
      raise ValueError("Password must be at least 6 characters")
    return value

  @field_validator("phone")
  @classmethod
  def phone_format(cls, value: str) -> str:
    value = value.strip()
    if not (value.startswith("+") and value[1:].isdigit() and 7 <= len(value) <= 16):
      raise ValueError("Phone must be in E.164 format, e.g. +91XXXXXXXXXX")
    return value


class OtpVerifyRequest(BaseModel):
  phone: str
  otp: str

  @field_validator("phone")
  @classmethod
  def phone_format(cls, value: str) -> str:
    value = value.strip()
    if not (value.startswith("+") and value[1:].isdigit() and 7 <= len(value) <= 16):
      raise ValueError("Phone must be in E.164 format, e.g. +91XXXXXXXXXX")
    return value


class LoginRequest(BaseModel):
  email: EmailStr
  password: str


class PhoneOtpSendRequest(BaseModel):
  phone: str

  @field_validator("phone")
  @classmethod
  def phone_format(cls, value: str) -> str:
    value = value.strip()
    if not (value.startswith("+") and value[1:].isdigit() and 7 <= len(value) <= 16):
      raise ValueError("Phone must be in E.164 format, e.g. +91XXXXXXXXXX")
    return value


class PhoneOtpVerifyRequest(BaseModel):
  phone: str
  otp: str

  @field_validator("phone")
  @classmethod
  def phone_format(cls, value: str) -> str:
    value = value.strip()
    if not (value.startswith("+") and value[1:].isdigit() and 7 <= len(value) <= 16):
      raise ValueError("Phone must be in E.164 format, e.g. +91XXXXXXXXXX")
    return value


class TokenResponse(BaseModel):
  access_token: str
  token_type: str = "bearer"
  user: dict


_pending_registrations: dict[str, dict] = {}


@router.post("/signup", status_code=202)
async def signup(body: SignupRequest, db: AsyncSession = Depends(get_db)):
  result_email = await db.execute(select(User).where(User.email == body.email))
  if result_email.scalars().first():
    raise HTTPException(status_code=409, detail="Email already registered")

  result_phone = await db.execute(select(User).where(User.phone == body.phone))
  if result_phone.scalars().first():
    raise HTTPException(status_code=409, detail="Phone number already registered")

  password_hash = bcrypt.hashpw(body.password.encode(), bcrypt.gensalt()).decode()

  _pending_registrations[body.phone] = {
    "name": body.name,
    "email": body.email,
    "phone": body.phone,
    "password_hash": password_hash,
  }

  otp = send_and_store_otp(body.phone)
  payload = {"message": f"OTP sent to {body.phone}. Please verify to complete registration."}
  if not is_twilio_enabled():
    payload["otp_debug"] = otp
  return payload


@router.post("/verify-otp", response_model=TokenResponse)
async def verify_otp_and_register(body: OtpVerifyRequest, db: AsyncSession = Depends(get_db)):
  pending = _pending_registrations.get(body.phone)
  if not pending:
    raise HTTPException(
      status_code=400,
      detail="No pending registration found for this phone. Please sign up first.",
    )

  if not verify_otp(body.phone, body.otp):
    raise HTTPException(status_code=400, detail="Invalid or expired OTP")

  new_user = User(
    name=pending["name"],
    email=pending["email"],
    phone=pending["phone"],
    password_hash=pending["password_hash"],
    is_verified=True,
  )
  db.add(new_user)
  await db.commit()
  await db.refresh(new_user)

  del _pending_registrations[body.phone]
  send_welcome_email(new_user.name, new_user.email)

  token = create_access_token(new_user.id)
  return TokenResponse(
    access_token=token,
    user={"id": new_user.id, "name": new_user.name, "email": new_user.email},
  )


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
  result = await db.execute(select(User).where(User.email == body.email))
  user = result.scalars().first()
  if not user:
    raise HTTPException(status_code=401, detail="Invalid email or password")

  if not bcrypt.checkpw(body.password.encode(), user.password_hash.encode()):
    raise HTTPException(status_code=401, detail="Invalid email or password")

  if not user.is_verified:
    raise HTTPException(
      status_code=403,
      detail="Phone not verified. Please complete OTP verification.",
    )

  token = create_access_token(user.id)
  return TokenResponse(
    access_token=token,
    user={"id": user.id, "name": user.name, "email": user.email},
  )


@router.post("/login-otp/send", status_code=202)
async def send_login_otp(body: PhoneOtpSendRequest, db: AsyncSession = Depends(get_db)):
  result = await db.execute(select(User).where(User.phone == body.phone))
  user = result.scalars().first()
  if not user:
    raise HTTPException(status_code=404, detail="No account found with this phone number")

  if not user.is_verified:
    raise HTTPException(status_code=403, detail="Account not verified")

  otp = send_and_store_otp(body.phone)
  payload = {"message": f"OTP sent to {body.phone}"}
  if not is_twilio_enabled():
    payload["otp_debug"] = otp
  return payload


@router.post("/login-otp/verify", response_model=TokenResponse)
async def verify_login_otp(body: PhoneOtpVerifyRequest, db: AsyncSession = Depends(get_db)):
  result = await db.execute(select(User).where(User.phone == body.phone))
  user = result.scalars().first()
  if not user:
    raise HTTPException(status_code=404, detail="No account found with this phone number")

  if not verify_otp(body.phone, body.otp):
    raise HTTPException(status_code=400, detail="Invalid or expired OTP")

  token = create_access_token(user.id)
  return TokenResponse(
    access_token=token,
    user={"id": user.id, "name": user.name, "email": user.email},
  )
