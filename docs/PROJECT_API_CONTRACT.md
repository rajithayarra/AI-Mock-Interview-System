
# PROJECT API CONTRACT

## 1. Common Naming Rules

All API request and response fields must use camelCase.

| Field | Meaning |
|---|---|
| userId | User ID |
| userName | User name |
| email | User email |
| role | Selected job role |
| difficulty | Interview difficulty |
| interviewId | Interview ID |
| questionId | Question ID |
| questionText | Interview question |
| answerText | User answer |
| overallScore | Final score |
| feedback | AI feedback |
| topic | Interview topic |
| resumeText | Extracted resume text |

## 2. Answer Submission API

Method: POST

Endpoint: /api/answers/submit

Request:
{
  "interviewId": "12345",
  "questionId": "Q001",
  "answerText": "Python is a programming language."
}

## 3. AI Evaluation API

Method: POST

Endpoint: /evaluate

Request:
{
  "role": "Python Developer",
  "questionText": "What is Python?",
  "answerText": "Python is a programming language."
}

Response:
{
  "overallScore": 8,
  "relevance": 9,
  "accuracy": 8,
  "completeness": 7,
  "clarity": 8,
  "feedback": "Good answer. Add more technical details."
}

## 4. Team Rules

1. Do not change agreed API field names without informing all members.
2. Use camelCase for JavaScript and API JSON fields.
3. Use snake_case for internal Python variables.
4. Test APIs before integrating frontend and backend.
5. Never upload API keys or passwords to GitHub.
6. Inform the team before changing shared API structures.
