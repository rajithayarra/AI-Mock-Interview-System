from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.question_service import generate_interview_questions

router = APIRouter()


class QuestionRequest(BaseModel):
    topic: str
    role: str = "Software Developer"
    difficulty: str = "Beginner"


@router.post("/generate")
def generate_questions(request: QuestionRequest):
    try:
        result = generate_interview_questions(
            topic=request.topic,
            role=request.role,
            difficulty=request.difficulty
        )
        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))