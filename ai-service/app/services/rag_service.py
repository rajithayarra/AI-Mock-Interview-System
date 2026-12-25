
from app.services.document_service import extract_text
from app.services.chunking_service import chunk_text
from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import store_chunks


def process_document(
    file_path: str,
    document_name: str,
    user_id: str,
    document_id: str
):
    # Extract text
    text = extract_text(file_path)

    # Split into chunks
    chunks = chunk_text(text)

    if not chunks:
        raise ValueError("No readable text found in the document.")

    # Generate embeddings
    embeddings = generate_embeddings(chunks)

    # Store user-specific chunks
    stored_count = store_chunks(
        chunks=chunks,
        embeddings=embeddings,
        document_name=document_name,
        user_id=user_id,
        document_id=document_id
    )

    return {
        "document_name": document_name,
        "document_id": document_id,
        "total_chunks": stored_count,
        "message": "Document processed successfully"
    }
