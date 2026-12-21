
from fastapi import APIRouter
from pydantic import BaseModel

from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import retrieve_chunks

router = APIRouter()


class QueryRequest(BaseModel):
    query: str


@router.post("/retrieve")
def retrieve_context(request: QueryRequest):

    query_embedding = generate_embeddings([request.query])

    results = retrieve_chunks(
        query_embedding=query_embedding,
        n_results=3
    )

    relevant_chunks = results["documents"][0]

    return {
        "query": request.query,
        "relevant_chunks": relevant_chunks
    }
