
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.question_service import generate_interview_questions

router = APIRouter()


class QuestionRequest(BaseModel):
    topic: str
    role: str = "Software Developer"
    difficulty: str = "Beginner"
    user_id: str | None = None
    document_id: str | None = None


@router.post("/generate")
def generate_questions(request: QuestionRequest):
    try:
        result = generate_interview_questions(
            topic=request.topic,
            role=request.role,
            difficulty=request.difficulty,
            user_id=request.user_id,
            document_id=request.document_id
        )

        return result

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("Question Generation Error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Failed to generate interview questions."
        )
