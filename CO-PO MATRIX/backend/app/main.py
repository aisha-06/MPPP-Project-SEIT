from contextlib import asynccontextmanager
import logging
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routes.auth_routes import router as auth_router
from app.routes.matrix_routes import router as matrix_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
  logger.info("Initializing database ...")
  await init_db()
  logger.info("Database initialized.")
  yield


app = FastAPI(
  title="MatrixHub Auth API",
  description="Authentication and database API for the MatrixHub UI.",
  version="1.0.0",
  lifespan=lifespan,
)

app.add_middleware(
  CORSMiddleware,
  allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ],
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(matrix_router)


@app.get("/health")
async def health():
  return {"status": "ok", "service": "auth", "database": "ready"}

if __name__ == "__main__":
  uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
