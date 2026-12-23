
const axios = require("axios");

const generateQuestions = async (topic, role, difficulty) => {
    try {
        const response = await axios.post(
            `${process.env.AI_SERVICE_URL}/questions/generate`,
            {
                topic,
                role,
                difficulty
            }
        );

        return response.data;

    } catch (error) {
        console.error(
            "AI Service Error:",
            error.response?.data || error.message
        );

        throw new Error("Failed to generate interview questions");
    }
};

module.exports = {
    generateQuestions
};
