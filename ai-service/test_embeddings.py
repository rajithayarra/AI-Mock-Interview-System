from app.services.embedding_service import generate_embeddings

sample_chunks = [
    "Python is a high-level programming language.",
    "Python supports object-oriented programming.",
    "Lists are mutable and tuples are immutable."
]

embeddings = generate_embeddings(sample_chunks)

print("Number of embeddings:", len(embeddings))
print("Dimensions of first embedding:", len(embeddings[0]))
print("First embedding preview:", embeddings[0][:5])