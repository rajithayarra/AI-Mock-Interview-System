from docx import Document

doc = Document()
doc.add_heading("Python Interview Preparation", level=1)

doc.add_paragraph(
    "Python is a high-level, interpreted programming language."
)
doc.add_paragraph(
    "Python supports object-oriented programming."
)
doc.add_paragraph(
    "Lists are mutable, whereas tuples are immutable."
)
doc.add_paragraph(
    "A dictionary stores data in key-value pairs."
)

doc.save("sample_interview.docx")

print("Sample DOCX created successfully!")