import chromadb
from pathlib import Path

VECTOR_DB_PATH = Path("data/vector_store")
VECTOR_DB_PATH.mkdir(parents=True, exist_ok=True)

client = chromadb.PersistentClient(
    path=str(VECTOR_DB_PATH)
)

collection = client.get_or_create_collection(
    name="interview_documents"
)


def store_chunks(chunks, embeddings, document_name):
    if not chunks:
        return 0

    ids = [
        f"{document_name}_{i}"
        for i in range(len(chunks))
    ]

    collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=[
            {"document_name": document_name}
            for _ in chunks
        ]
    )

    return len(chunks)
def retrieve_chunks(query_embedding, n_results=3):
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=n_results
    )

    return results