from sentence_transformers import SentenceTransformer

# Load the embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")


def generate_embeddings(chunks: list[str]):
    if not chunks:
        return []

    embeddings = model.encode(
        chunks,
        convert_to_numpy=True
    )

    return embeddings.tolist()