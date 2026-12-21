from app.services.chunking_service import chunk_text

sample_text = """
Python is a high-level programming language.
Python supports object-oriented programming.
Lists are mutable and tuples are immutable.
Dictionaries store data in key-value pairs.
Python is widely used in AI and Machine Learning.
"""

chunks = chunk_text(
    sample_text,
    chunk_size=10,
    overlap=2
)

for i, chunk in enumerate(chunks, start=1):
    print(f"\nChunk {i}:")
    print(chunk)