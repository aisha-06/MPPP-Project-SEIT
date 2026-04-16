from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import text, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import MatrixHistory
from auth import get_current_user_id
from matrix_engine import build_keyword_matrix
from ollama_engine import OLLAMA_MODEL, attach_explanations

router = APIRouter(prefix="/matrix", tags=["Matrix"])


class MatrixGenerateRequest(BaseModel):
  subject: str = ""
  branch: str = ""
  semester: str = ""
  cos: list[str] = Field(..., min_length=1)

  @field_validator("cos")
  @classmethod
  def validate_cos(cls, values):
    cleaned = [str(value).strip() for value in values if str(value).strip()]
    if not cleaned:
      raise ValueError("At least one course outcome is required.")
    return cleaned


@router.post("/generate")
async def generate_matrix(
    body: MatrixGenerateRequest,
    db: AsyncSession = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
  result = await db.execute(
    text("SELECT po_code, description, keywords FROM po_table ORDER BY id")
  )
  po_rows = [
    {
      "po_code": row[0],
      "description": row[1],
      "keywords": row[2],
    }
    for row in result.fetchall()
  ]

  if not po_rows:
    raise HTTPException(status_code=404, detail="No program outcomes found in po_table.")

  matrix, details, po_codes, confidence = build_keyword_matrix(body.cos, po_rows)
  course_context = f"Subject: {body.subject}; Branch: {body.branch}; Semester: {body.semester}"
  details = attach_explanations(course_context, body.cos, details)

  matrix_data = {
    "matrix": matrix,
    "details": details,
    "po_codes": po_codes,
    "model": f"keyword-db + tfidf + faculty-style rules + ollama({OLLAMA_MODEL})",
    "confidence": confidence,
  }

  # Save to history
  new_history = MatrixHistory(
      user_id=user_id,
      subject=body.subject,
      branch=body.branch,
      semester=body.semester,
      cos=body.cos,
      matrix_data=matrix_data
  )
  db.add(new_history)
  await db.commit()
  await db.refresh(new_history)

  return {
    "id": new_history.id,
    **matrix_data
  }


@router.get("/history")
async def get_history(
    db: AsyncSession = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    result = await db.execute(
        select(MatrixHistory).where(MatrixHistory.user_id == user_id).order_by(MatrixHistory.created_at.desc())
    )
    histories = result.scalars().all()
    return histories


@router.get("/history/{history_id}")
async def get_history_item(
    history_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    result = await db.execute(
        select(MatrixHistory).where(
            MatrixHistory.id == history_id,
            MatrixHistory.user_id == user_id
        )
    )
    history_item = result.scalars().first()
    if not history_item:
        raise HTTPException(status_code=404, detail="History not found")
    return history_item


@router.delete("/history/{history_id}")
async def delete_history_item(
    history_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    result = await db.execute(
        select(MatrixHistory).where(
            MatrixHistory.id == history_id,
            MatrixHistory.user_id == user_id
        )
    )
    history_item = result.scalars().first()
    if not history_item:
        raise HTTPException(status_code=404, detail="History not found")

    await db.delete(history_item)
    await db.commit()
    return {"status": "deleted", "id": history_id}
