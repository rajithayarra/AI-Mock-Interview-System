
const axios = require("axios");

// Generate Interview Questions
const generateQuestions = async (
    topic,
    role,
    difficulty,
    userId = null,
    documentId = null
) => {
    try {
        const response = await axios.post(
            `${process.env.AI_SERVICE_URL}/questions/generate`,
            {
                topic,
                role,
                difficulty,
                user_id: userId,
                document_id: documentId
            }
        );

        return response.data;

    } catch (error) {
        console.error(
            "AI Question Generation Error:",
            error.response?.data || error.message
        );

        throw new Error(
            error.response?.data?.detail ||
            "Failed to generate interview questions"
        );
    }
};


// Upload Interview Material to Python AI Service
const uploadDocument = async (
    file,
    userId,
    documentId
) => {
    try {
        const formData = new FormData();

        const fileBlob = new Blob(
            [file.buffer],
            { type: file.mimetype }
        );

        formData.append(
            "file",
            fileBlob,
            file.originalname
        );

        formData.append("user_id", userId);
        formData.append("document_id", documentId);

        const response = await axios.post(
            `${process.env.AI_SERVICE_URL}/documents/upload`,
            formData,
            { timeout: 120000 }
        );

        return response.data;

    } catch (error) {
        console.error(
            "AI Document Upload Error:",
            error.response?.data || error.message
        );

        throw new Error(
            error.response?.data?.detail ||
            "Failed to upload interview material"
        );
    }
};


// Evaluate Candidate Answer
const evaluateAnswer = async (
    question,
    answer,
    topic,
    role,
    difficulty
) => {
    try {
        const response = await axios.post(
            `${process.env.AI_SERVICE_URL}/evaluation/evaluate`,
            {
                question,
                answer,
                topic,
                role,
                difficulty
            }
        );

        return response.data;

    } catch (error) {
        console.error(
            "AI Answer Evaluation Error:",
            error.response?.data || error.message
        );

        throw new Error("Failed to evaluate interview answer");
    }
};


module.exports = {
    generateQuestions,
    uploadDocument,
    evaluateAnswer
};
