from fastapi import FastAPI
from app.routes.document_routes import router as document_router
from app.routes.rag_routes import router as rag_router
from app.routes.question_routes import router as question_router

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


app.include_router(
    document_router,
    prefix="/documents",
    tags=["Documents"]
)
app.include_router(rag_router, prefix="/rag", tags=["RAG"])
app.include_router(question_router, prefix="/questions", tags=["Questions"])