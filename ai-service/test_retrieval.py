from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import retrieve_chunks

query = "What is the difference between lists and tuples in Python?"

query_embedding = generate_embeddings([query])

results = retrieve_chunks(
    query_embedding=query_embedding,
    n_results=3
)

print("\nRelevant Chunks:")

for i, chunk in enumerate(results["documents"][0], start=1):
    print(f"\nChunk {i}:")
    print(chunk)