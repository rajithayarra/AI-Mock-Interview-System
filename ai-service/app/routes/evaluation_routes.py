
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.evaluation_service import evaluate_answer

router = APIRouter()


class EvaluationRequest(BaseModel):
    question: str
    answer: str
    topic: str
    role: str = "Software Developer"
    difficulty: str = "Easy"


@router.post("/evaluate")
def evaluate(request: EvaluationRequest):
    try:
        result = evaluate_answer(
            question=request.question,
            answer=request.answer,
            topic=request.topic,
            role=request.role,
            difficulty=request.difficulty
        )

        return result

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Answer evaluation failed."
        )
