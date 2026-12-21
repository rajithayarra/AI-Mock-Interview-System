from app.services.document_service import extract_text

file_path = input("Enter PDF/DOCX file path: ")

try:
    text = extract_text(file_path)

    print("\nDocument extracted successfully!")
    print("\nExtracted Text:")
    print(text[:2000])

except Exception as e:
    print("Error:", e)