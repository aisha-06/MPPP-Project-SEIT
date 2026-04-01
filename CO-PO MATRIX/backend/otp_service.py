"""
otp_service.py - OTP generation, storage, and verification.

MOCK MODE (default): when Twilio credentials are not in .env, the OTP is
printed to the FastAPI console instead of being sent via SMS.

To enable real SMS: fill TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
and TWILIO_PHONE_NUMBER in your .env file.
"""

import logging
import os
import random
import string
import time
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

# In-memory OTP store: { phone: (otp, expiry_timestamp) }
_otp_store: dict[str, tuple[str, float]] = {}
OTP_TTL_SECONDS = 300  # 5 minutes

# Twilio credentials (optional)
_TWILIO_SID = os.getenv("TWILIO_ACCOUNT_SID", "").strip()
_TWILIO_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "").strip()
_TWILIO_PHONE = os.getenv("TWILIO_PHONE_NUMBER", "").strip()
_USE_TWILIO = bool(_TWILIO_SID and _TWILIO_TOKEN and _TWILIO_PHONE)


def is_twilio_enabled() -> bool:
    """Return True when real SMS delivery is configured."""
    return _USE_TWILIO


def generate_otp() -> str:
    """Return a random 6-digit numeric OTP string."""
    return "".join(random.choices(string.digits, k=6))


def _normalize_phone(phone: str) -> str:
    return (phone or "").strip()


def _normalize_otp(otp: str) -> str:
    return "".join(ch for ch in (otp or "").strip() if ch.isdigit())


def store_otp(phone: str, otp: str) -> None:
    """Save OTP with a TTL expiry timestamp."""
    _otp_store[_normalize_phone(phone)] = (_normalize_otp(otp), time.time() + OTP_TTL_SECONDS)


def _safe_print(msg: str) -> None:
    """Best-effort printing; never raise from logging/console output."""
    try:
        print(msg, flush=True)
    except Exception:
        logger.info(msg)


def send_otp(phone: str, otp: str) -> None:
    """
    Send OTP via Twilio SMS if credentials are configured,
    otherwise print to console (mock mode).
    """
    phone = _normalize_phone(phone)
    otp = _normalize_otp(otp)
    if _USE_TWILIO:
        try:
            from twilio.rest import Client

            client = Client(_TWILIO_SID, _TWILIO_TOKEN)
            message = client.messages.create(
                body=f"Your CO-PO Matrix OTP is: {otp}. Valid for 5 minutes.",
                from_=_TWILIO_PHONE,
                to=phone,
            )
            _safe_print(f"[Twilio] SMS sent to {phone}, SID={message.sid}")
        except Exception as e:
            _safe_print(f"[Twilio ERROR] Failed to send SMS: {e}")
            _safe_print(f"[MOCK OTP] Phone: {phone} | OTP: {otp}")
    else:
        _safe_print("\n" + "=" * 50)
        _safe_print(f"  [MOCK OTP] Phone : {phone}")
        _safe_print(f"  [MOCK OTP] Code  : {otp}")
        _safe_print("  [MOCK OTP] Valid for 5 minutes")
        _safe_print("=" * 50 + "\n")


def send_and_store_otp(phone: str) -> str:
    """Generate, store, and send an OTP. Returns OTP (for testing)."""
    otp = generate_otp()
    phone = _normalize_phone(phone)
    store_otp(phone, otp)
    send_otp(phone, otp)
    return otp


def verify_otp(phone: str, otp: str) -> bool:
    """
    Verify OTP for a phone number.
    Returns True if valid and not expired. Deletes on success.
    """
    phone = _normalize_phone(phone)
    otp = _normalize_otp(otp)
    entry = _otp_store.get(phone)
    if entry is None:
        return False
    stored_otp, expiry = entry
    if time.time() > expiry:
        del _otp_store[phone]
        return False
    if stored_otp != otp:
        return False
    del _otp_store[phone]  # one-time use
    return True
