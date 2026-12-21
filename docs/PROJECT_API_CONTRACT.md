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
| materialMode | userUpload or builtIn |

- JavaScript/API JSON: camelCase
- Internal Python variables: snake_case
- Use JSON for API request and response bodies unless file upload is required.

## 2. Authentication APIs – Backend

### Register
Method: POST  
Endpoint: `/api/auth/register`

### Login
Method: POST  
Endpoint: `/api/auth/login`

### User Profile
Method: GET  
Endpoint: `/api/users/profile`

## 3. Document Upload API

### Backend API

Method: POST  
Endpoint: `/api/documents/upload`

Content-Type: multipart/form-data

Fields:
- file: PDF or DOCX
- materialMode: userUpload

Backend responsibilities:
1. Receive document from frontend.
2. Forward document to Python AI service.
3. Save document metadata.
4. Return processing status.

### AI Service API

Method: POST  
Endpoint: `/documents/upload`

Content-Type: multipart/form-data

Response:
```json
{
  "message": "Document processed successfully",
  "filename": "python_interview.docx",
  "total_chunks": 2
}
```

## 4. RAG Retrieval API – AI Service

Method: POST  
Endpoint: `/rag/retrieve`

Request:
```json
{
  "query": "What is Python?"
}
```

Response:
```json
{
  "query": "What is Python?",
  "relevant_chunks": [
    "Python is a high-level programming language."
  ]
}
```

## 5. Interview Start API – Backend

Method: POST  
Endpoint: `/api/interviews/start`

Request:
```json
{
  "role": "Python Developer",
  "difficulty": "Easy",
  "topic": "Python",
  "materialMode": "userUpload",
  "documentName": "python_interview.docx"
}
```

Response:
```json
{
  "interviewId": "12345",
  "message": "Interview started successfully"
}
```

## 6. AI Question Generation API – AI Service

Method: POST  
Endpoint: `/questions/generate`

Request:
```json
{
  "role": "Python Developer",
  "difficulty": "Easy",
  "topic": "Python",
  "materialMode": "userUpload",
  "documentName": "python_interview.docx"
}
```

Expected response:
```json
{
  "questions": [
    {
      "questionId": "Q001",
      "questionText": "What is Python?"
    },
    {
      "questionId": "Q002",
      "questionText": "What is the difference between lists and tuples?"
    }
  ]
}
```

Note: This is the planned API contract. AI team will implement this endpoint.

## 7. Answer Submission API – Backend

Method: POST  
Endpoint: `/api/answers/submit`

Request:
```json
{
  "interviewId": "12345",
  "questionId": "Q001",
  "answerText": "Python is a programming language."
}
```

## 8. AI Evaluation API – AI Service

Method: POST  
Endpoint: `/evaluate`

Request:
```json
{
  "role": "Python Developer",
  "questionText": "What is Python?",
  "answerText": "Python is a programming language."
}
```

Expected response:
```json
{
  "overallScore": 8,
  "relevance": 9,
  "accuracy": 8,
  "completeness": 7,
  "clarity": 8,
  "feedback": "Good answer. Add more technical details."
}
```

Note: Planned for a later development phase.

## 9. Team Responsibilities

### Frontend Member
- React UI
- Login and signup screens
- Dashboard
- Interview setup
- Document upload interface
- Interview questions display
- Answer submission interface
- Results screen

### Backend Member
- Node.js and Express
- MongoDB integration
- Authentication
- User and interview management
- Document metadata management
- AI service integration
- Answer and result storage

### AI/RAG Member
- Python and FastAPI
- PDF/DOCX extraction
- Text chunking
- Embeddings
- ChromaDB
- RAG retrieval
- LLM question generation
- Answer evaluation

## 10. First Review Integration Flow

Frontend → Backend → AI Service → RAG → LLM → Backend → Frontend

Expected demo:
1. Candidate selects job role and difficulty.
2. Candidate uploads interview material.
3. Backend forwards the document to AI service.
4. AI service extracts and stores document chunks.
5. RAG retrieves relevant context.
6. LLM generates interview questions.
7. Frontend displays generated questions.

## 11. Team Rules

1. Do not change agreed API field names without informing all members.
2. Use camelCase for JavaScript and API JSON fields.
3. Use snake_case for internal Python variables.
4. Test APIs before integrating frontend and backend.
5. Never upload API keys or passwords to GitHub.
6. Inform the team before changing shared API structures.
7. Each member must work on their assigned Git branch.
8. Communicate integration errors with the concerned member.