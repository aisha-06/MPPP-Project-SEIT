import logging
import os
from typing import AsyncGenerator

from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import declarative_base

load_dotenv()

logger = logging.getLogger(__name__)


def _build_database_url() -> str:
  database_url = os.getenv("DATABASE_URL")
  if database_url:
    if database_url.startswith("postgresql://"):
      return database_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    return database_url

  db_user = os.getenv("DB_USER", "postgres")
  db_password = os.getenv("DB_PASSWORD", "postgres")
  db_host = os.getenv("DB_HOST", "localhost")
  db_port = os.getenv("DB_PORT", "5432")
  db_name = os.getenv("DB_NAME", "co_po_matrix")
  return f"postgresql+asyncpg://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"


DATABASE_URL = _build_database_url()

engine = create_async_engine(
  DATABASE_URL,
  pool_size=10,
  max_overflow=20,
  pool_pre_ping=True,
)

AsyncSessionFactory = async_sessionmaker(engine, expire_on_commit=False)
Base = declarative_base()


async def init_db() -> None:
  from app import models  # noqa: F401

  async with engine.begin() as conn:
    await conn.run_sync(Base.metadata.create_all)
  logger.info("Database tables ensured.")


async def get_db() -> AsyncGenerator[AsyncSession, None]:
  async with AsyncSessionFactory() as session:
    try:
      yield session
      await session.commit()
    except Exception:
      await session.rollback()
      raise
