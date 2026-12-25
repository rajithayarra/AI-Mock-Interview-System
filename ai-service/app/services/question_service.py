
import json
import re

from app.services.embedding_service import generate_embeddings
from app.rag.vector_store import retrieve_chunks
from app.services.llm_service import generate_text


def generate_interview_questions(
    topic: str,
    role: str = "Software Developer",
    difficulty: str = "Beginner",
    user_id: str = None,
    document_id: str = None
):
    relevant_chunks = []

    # STEP 1: Retrieve only the selected user's uploaded document
    if document_id:
        if not user_id:
            raise ValueError("User ID is required for document-based generation.")

        query = f"{role} interview questions about {topic}"
        query_embedding = generate_embeddings([query])

        results = retrieve_chunks(
            query_embedding=query_embedding,
            n_results=3,
            user_id=user_id,
            document_id=document_id
        )

        documents = results.get("documents", [[]])[0]
        distances = results.get("distances", [[]])[0]

        relevant_chunks = [
            doc
            for doc, distance in zip(documents, distances)
            if distance < 1.2
        ]

        if not relevant_chunks:
            raise ValueError(
                "No relevant content found in the uploaded document for this topic."
            )

    # STEP 2: Prepare the prompt
    if document_id:
        context = "\n\n".join(relevant_chunks)

        prompt = f"""
You are an experienced technical interviewer.

Generate exactly 5 {difficulty} level interview questions
for the role of {role}.

Selected Topic: {topic}

Use the following uploaded document as your primary source:

{context}

Rules:
1. Questions must be relevant to the selected topic and role.
2. Base questions strictly on the uploaded document.
3. Do not invent information outside the document.
4. Generate different questions, not repeated questions.
5. Return exactly 5 questions.
6. Return valid JSON only. No Markdown or explanations.

Required JSON format:
{{
    "questions": [
        {{
            "questionId": "Q001",
            "questionText": "Question text"
        }}
    ]
}}
"""
    else:
        prompt = f"""
You are an experienced technical interviewer.

Generate exactly 5 {difficulty} level interview questions
for the following interview:

Selected Topic: {topic}
Interview Role: {role}

Use your general technical knowledge to create
accurate and relevant interview questions.

Rules:
1. Every question must focus on the selected topic.
2. Questions must match the selected interview role.
3. Do not generate questions about unrelated programming languages or technologies.
4. Generate different questions, not repeated questions.
5. Include a suitable mix of conceptual and practical questions.
6. Return exactly 5 questions.
7. Return valid JSON only. No Markdown or explanations.

Required JSON format:
{{
    "questions": [
        {{
            "questionId": "Q001",
            "questionText": "Question text"
        }}
    ]
}}
"""

    # STEP 3: Generate questions using Gemini
    response = generate_text(prompt)

    # STEP 4: Parse JSON response
    cleaned_response = response.strip()

    cleaned_response = re.sub(
        r"^```(?:json)?\s*|\s*```$",
        "",
        cleaned_response,
        flags=re.IGNORECASE
    )

    parsed_response = json.loads(cleaned_response)

    questions = parsed_response.get("questions", [])

    if not isinstance(questions, list) or len(questions) != 5:
        raise ValueError("AI must generate exactly 5 interview questions.")

    # STEP 5: Validate and standardize question IDs
    validated_questions = []

    for index, question in enumerate(questions, start=1):
        question_text = question.get("questionText")

        if not isinstance(question_text, str) or not question_text.strip():
            raise ValueError("AI returned an invalid question.")

        validated_questions.append({
            "questionId": f"Q{index:03d}",
            "questionText": question_text.strip()
        })

    return {
        "topic": topic,
        "role": role,
        "difficulty": difficulty,
        "retrieved_context": relevant_chunks,
        "questions": validated_questions
    }
