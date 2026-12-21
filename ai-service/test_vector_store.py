from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import store_chunks

sample_chunks = [
    "Python is a high-level programming language.",
    "Python supports object-oriented programming.",
    "Lists are mutable and tuples are immutable."
]

embeddings = generate_embeddings(sample_chunks)

stored_count = store_chunks(
    chunks=sample_chunks,
    embeddings=embeddings,
    document_name="sample_interview"
)

print("Chunks stored successfully:", stored_count)