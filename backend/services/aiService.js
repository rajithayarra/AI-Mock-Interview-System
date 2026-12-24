
const axios = require("axios");

// Generate Interview Questions
const generateQuestions = async (topic, role, difficulty) => {
    try {
        const response = await axios.post(
            `${process.env.AI_SERVICE_URL}/questions/generate`,
            { topic, role, difficulty }
        );

        return response.data;

    } catch (error) {
        console.error(
            "AI Question Generation Error:",
            error.response?.data || error.message
        );

        throw new Error("Failed to generate interview questions");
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
    evaluateAnswer
};
