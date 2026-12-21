from app.services.document_service import extract_text
from app.services.chunking_service import chunk_text
from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import store_chunks


def process_document(file_path: str, document_name: str):
    # Step 1: Extract text
    text = extract_text(file_path)

    # Step 2: Split text into chunks
    chunks = chunk_text(text)

    # Step 3: Generate embeddings
    embeddings = generate_embeddings(chunks)

    # Step 4: Store in ChromaDB
    stored_count = store_chunks(
        chunks=chunks,
        embeddings=embeddings,
        document_name=document_name
    )

    return {
        "document_name": document_name,
        "total_chunks": stored_count,
        "message": "Document processed successfully"
    }