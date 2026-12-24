
import json

from app.services.llm_service import generate_text


def evaluate_answer(
    question: str,
    answer: str,
    topic: str,
    role: str = "Software Developer",
    difficulty: str = "Easy"
):
    prompt = f"""
    You are an experienced technical interviewer.

    Evaluate the candidate's interview answer.

    Topic: {topic}
    Role: {role}
    Difficulty: {difficulty}

    Interview Question:
    {question}

    Candidate Answer:
    {answer}

    Evaluate based on:
    1. Technical correctness
    2. Relevance to the question
    3. Clarity and completeness

    Give a score from 0 to 10.

    Return ONLY valid JSON in this exact format:
    {{
        "score": 8,
        "feedback": "Your feedback here"
    }}

    Rules:
    - Score must be an integer between 0 and 10.
    - Give honest and constructive feedback.
    - Do not reward incorrect or irrelevant answers.
    - Do not invent facts.
    - Return JSON only. No Markdown.
    """

    response = generate_text(prompt)

    try:
        result = json.loads(response)
    except json.JSONDecodeError:
        raise ValueError("Gemini returned an invalid evaluation response.")

    score = result.get("score")
    feedback = result.get("feedback")

    if not isinstance(score, int) or isinstance(score, bool) or not 0 <= score <= 10:
        raise ValueError("Invalid evaluation score returned by Gemini.")

    if not isinstance(feedback, str) or not feedback.strip():
        raise ValueError("Invalid feedback returned by Gemini.")

    return {
        "score": score,
        "maxScore": 10,
        "feedback": feedback.strip()
    }
