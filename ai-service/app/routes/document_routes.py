
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from pathlib import Path
import shutil

from app.services.rag_service import process_document

router = APIRouter()

UPLOAD_DIR = Path("data/documents")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    user_id: str = Form(...),
    document_id: str = Form(...)
):
    extension = Path(file.filename).suffix.lower()

    if extension not in [".pdf", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported."
        )

    if not user_id.strip() or not document_id.strip():
        raise HTTPException(
            status_code=400,
            detail="User ID and document ID are required."
        )

    safe_filename = Path(file.filename).name
    file_path = UPLOAD_DIR / f"{document_id}{extension}"

    try:
        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        result = process_document(
            file_path=str(file_path),
            document_name=Path(safe_filename).stem,
            user_id=user_id.strip(),
            document_id=document_id.strip()
        )

        return {
            "message": result["message"],
            "filename": safe_filename,
            "document_id": document_id,
            "total_chunks": result["total_chunks"]
        }

    except ValueError as error:
        file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(error))

    except Exception as error:
        print("Document Upload Error:", str(error))
        file_path.unlink(missing_ok=True)
        raise HTTPException(
            status_code=500,
            detail="Document processing failed."
        )

    finally:
        await file.close()
