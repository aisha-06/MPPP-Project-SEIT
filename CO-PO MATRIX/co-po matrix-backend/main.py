from fastapi import FastAPI
from database import get_connection
from nlp_engine import similarity_score
from matrix_service import correlation, explanation

app = FastAPI()

@app.get("/")
def home():
    return {"message": "Backend running"}