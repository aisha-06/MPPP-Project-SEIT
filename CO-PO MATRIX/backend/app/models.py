from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Integer, String, JSON, ForeignKey
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
  __tablename__ = "users"

  id = Column(Integer, primary_key=True, index=True)
  name = Column(String(100), nullable=False)
  email = Column(String(150), unique=True, index=True, nullable=False)
  phone = Column(String(20), unique=True, index=True, nullable=False)
  password_hash = Column(String(200), nullable=False)
  is_verified = Column(Boolean, default=False)
  created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

  matrices = relationship("MatrixHistory", back_populates="user")
  settings = relationship("UserSettings", back_populates="user", uselist=False)

  def __repr__(self):
    return f"<User id={self.id} email={self.email}>"

class UserSettings(Base):
  __tablename__ = "user_settings"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
  department = Column(String(200), default="")
  default_model = Column(String(50), default="hybrid")
  email_notifs = Column(Boolean, default=True)
  auto_save = Column(Boolean, default=True)
  dark_mode = Column(Boolean, default=False)
  
  user = relationship("User", back_populates="settings")

  def __repr__(self):
    return f"<UserSettings user_id={self.user_id}>"


class MatrixHistory(Base):
  __tablename__ = "matrix_history"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
  subject = Column(String(200), nullable=False)
  branch = Column(String(100))
  semester = Column(String(50))
  cos = Column(JSON, nullable=False)
  matrix_data = Column(JSON, nullable=False)
  created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

  user = relationship("User", back_populates="matrices")

  def __repr__(self):
    return f"<MatrixHistory id={self.id} subject={self.subject}>"

