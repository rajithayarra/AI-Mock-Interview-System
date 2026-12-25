
const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

export const API_URL = API_BASE_URL;

// Common API response handler
const handleResponse = async (response) => {
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || data.detail || "Something went wrong");
    }

    return data;
};

// Get JWT token
const getAuthHeaders = () => {
    const token = localStorage.getItem("authToken");

    if (!token) {
        throw new Error("Please login to continue.");
    }

    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };
};

// USER REGISTRATION
export const registerUser = async (userData) => {
    const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        }
    );

    return handleResponse(response);
};

// USER LOGIN
export const loginUser = async (credentials) => {
    const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(credentials)
        }
    );

    return handleResponse(response);
};

// UPLOAD INTERVIEW MATERIAL
export const uploadInterviewMaterialAPI = async (file) => {
    const token = localStorage.getItem("authToken");

    if (!token) {
        throw new Error("Please login to continue.");
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
        `${API_BASE_URL}/api/interviews/upload-material`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        }
    );

    return handleResponse(response);
};

// START INTERVIEW - GENERATE AI QUESTIONS
export const startInterviewAPI = async (interviewData) => {
    const response = await fetch(
        `${API_BASE_URL}/api/interviews/start`,
        {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                topic: interviewData.topic,
                role: interviewData.role,
                difficulty: interviewData.difficulty,
                documentId: interviewData.documentId || null
            })
        }
    );

    return handleResponse(response);
};

// SUBMIT ANSWER - AI EVALUATION
export const submitAnswerAPI = async (
    interviewId,
    questionId,
    answerText
) => {
    const response = await fetch(
        `${API_BASE_URL}/api/interviews/${interviewId}/answer`,
        {
            method: "POST",
            headers: getAuthHeaders(),
            body: JSON.stringify({
                questionId,
                answerText
            })
        }
    );

    return handleResponse(response);
};

// GET INTERVIEW HISTORY
export const getInterviewHistoryAPI = async () => {
    const response = await fetch(
        `${API_BASE_URL}/api/interviews/history`,
        {
            method: "GET",
            headers: getAuthHeaders()
        }
    );

    return handleResponse(response);
};

// GET INTERVIEW DETAILS
export const getInterviewDetailsAPI = async (interviewId) => {
    const response = await fetch(
        `${API_BASE_URL}/api/interviews/${interviewId}`,
        {
            method: "GET",
            headers: getAuthHeaders()
        }
    );

    return handleResponse(response);
};
