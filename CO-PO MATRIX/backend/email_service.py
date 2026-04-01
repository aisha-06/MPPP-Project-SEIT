"""
email_service.py — Welcome email via SMTP (Gmail).

If SMTP_EMAIL or SMTP_PASSWORD is not set in .env, email sending is
silently skipped so the app still works without email configuration.
To enable: set SMTP_EMAIL and SMTP_PASSWORD (Gmail App Password) in .env.
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from dotenv import load_dotenv

load_dotenv()

_SMTP_EMAIL    = os.getenv("SMTP_EMAIL", "").strip()
_SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "").strip()
_SMTP_HOST     = os.getenv("SMTP_HOST", "smtp.gmail.com")
_SMTP_PORT     = int(os.getenv("SMTP_PORT", "587"))
_EMAIL_ENABLED = bool(_SMTP_EMAIL and _SMTP_PASSWORD)


def send_welcome_email(name: str, to_email: str) -> None:
    """
    Send a welcome email to a newly registered user.
    Silently skips if SMTP is not configured.
    """
    if not _EMAIL_ENABLED:
        print(f"[Email] SMTP not configured — skipping welcome email to {to_email}")
        return

    subject = "Welcome to CO–PO Matrix System! 🎓"

    # HTML email body
    html_body = f"""
    <html>
      <body style="font-family: Arial, sans-serif; background:#f4f7fb; padding:20px;">
        <div style="max-width:560px; margin:auto; background:#fff; border-radius:12px;
                    box-shadow:0 2px 10px rgba(0,0,0,0.08); overflow:hidden;">
          <div style="background:linear-gradient(135deg,#1a73e8,#0d47a1); padding:28px 32px;">
            <h1 style="color:#fff; margin:0; font-size:22px;">
              📘 CO–PO Mapping System
            </h1>
            <p style="color:#c8d8f5; margin:6px 0 0;">Outcome Based Education Management Portal</p>
          </div>
          <div style="padding:32px;">
            <h2 style="color:#1a73e8; margin-top:0;">Welcome, {name}! 🎉</h2>
            <p style="color:#444; line-height:1.7;">
              Your account has been <strong>successfully created</strong> on the
              CO–PO Matrix System. You can now log in and start generating
              Course Outcome – Programme Outcome mapping matrices.
            </p>
            <table style="width:100%; border-collapse:collapse; margin:20px 0;">
              <tr style="background:#f0f4fd;">
                <td style="padding:10px 14px; color:#555; font-weight:600;">Name</td>
                <td style="padding:10px 14px; color:#333;">{name}</td>
              </tr>
              <tr>
                <td style="padding:10px 14px; color:#555; font-weight:600;">Email</td>
                <td style="padding:10px 14px; color:#333;">{to_email}</td>
              </tr>
            </table>
            <p style="color:#888; font-size:13px; margin-top:24px;">
              If you did not create this account, please ignore this email.
            </p>
          </div>
          <div style="background:#f4f7fb; padding:16px 32px; text-align:center;">
            <p style="color:#aaa; font-size:12px; margin:0;">
              © 2025 CO–PO Matrix System — SEIT Project
            </p>
          </div>
        </div>
      </body>
    </html>
    """

    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"]    = _SMTP_EMAIL
    msg["To"]      = to_email
    msg.attach(MIMEText(html_body, "html"))

    try:
        with smtplib.SMTP(_SMTP_HOST, _SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(_SMTP_EMAIL, _SMTP_PASSWORD)
            server.sendmail(_SMTP_EMAIL, to_email, msg.as_string())
        print(f"[Email] Welcome email sent to {to_email}")
    except Exception as e:
        print(f"[Email ERROR] Failed to send email to {to_email}: {e}")
