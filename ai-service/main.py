
from fastapi import FastAPI

from app.routes.document_routes import router as document_router
from app.routes.rag_routes import router as rag_router
from app.routes.question_routes import router as question_router
from app.routes.evaluation_routes import router as evaluation_router


app = FastAPI(
    title="AI Mock Interview System",
    description="AI and RAG based mock interview service",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "AI Mock Interview Service is running!"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AI/RAG Service"
    }


# Document Upload API
app.include_router(
    document_router,
    prefix="/documents",
    tags=["Documents"]
)


# RAG Retrieval API
app.include_router(
    rag_router,
    prefix="/rag",
    tags=["RAG"]
)


# Interview Question Generation API
app.include_router(
    question_router,
    prefix="/questions",
    tags=["Questions"]
)


# AI Answer Evaluation API
app.include_router(
    evaluation_router,
    prefix="/evaluation",
    tags=["Answer Evaluation"]
)
