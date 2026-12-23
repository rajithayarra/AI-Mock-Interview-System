import json

from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import retrieve_chunks
from app.services.llm_service import generate_text


def generate_interview_questions(
    topic: str,
    role: str = "Software Developer",
    difficulty: str = "Beginner"
):
    # Step 1: Generate query embedding
    query = f"{role} interview questions about {topic}"
    query_embedding = generate_embeddings([query])

    # Step 2: Retrieve context
    results = retrieve_chunks(
        query_embedding=query_embedding,
        n_results=3
    )

    documents = results["documents"][0]
    distances = results["distances"][0]

    # Step 3: Filter irrelevant chunks
    relevant_data = [
        (doc, distance)
        for doc, distance in zip(documents, distances)
        if distance < 1.2
    ]

    relevant_chunks = [doc for doc, distance in relevant_data]

    if not relevant_chunks:
        return {
            "topic": topic,
            "role": role,
            "difficulty": difficulty,
            "retrieved_context": [],
            "questions": []
        }

    # Step 4: Prepare context
    context = "\n\n".join(relevant_chunks)

    prompt = f"""
    You are an experienced technical interviewer.

    Generate exactly 5 {difficulty} level interview questions
    for the role of {role}.

    Topic: {topic}

    Use only the following retrieved context:
    {context}

    Return valid JSON in this exact format:
    {{
        "questions": [
            {{
                "questionId": "Q001",
                "questionText": "Question text"
            }}
        ]
    }}

    Rules:
    1. Generate clear interview questions.
    2. Questions must be relevant to the context.
    3. Do not invent facts outside the context.
    4. Return JSON only. No Markdown or explanations.
    """

    # Step 5: Generate questions
    response = generate_text(prompt)

    # Step 6: Parse JSON response
    parsed_response = json.loads(response)

    questions = parsed_response["questions"]

    return {
        "topic": topic,
        "role": role,
        "difficulty": difficulty,
        "retrieved_context": relevant_chunks,
        "questions": questions
    }