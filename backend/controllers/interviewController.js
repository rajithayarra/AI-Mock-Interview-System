
const mongoose = require("mongoose");
const Interview = require("../models/Interview");
const { generateQuestions } = require("../services/aiService");

// START INTERVIEW AND GENERATE QUESTIONS
const startInterview = async (req, res) => {
    try {
        const { topic, role, difficulty } = req.body;

        if (!topic || !role) {
            return res.status(400).json({
                message: "Please provide topic and interview role"
            });
        }

        const selectedDifficulty = difficulty || "Medium";

        if (!["Easy", "Medium", "Hard"].includes(selectedDifficulty)) {
            return res.status(400).json({
                message: "Difficulty must be Easy, Medium, or Hard"
            });
        }

        // Call Python AI service
        const aiResponse = await generateQuestions(
            topic,
            role,
            selectedDifficulty
        );

        // Validate AI response
        if (
            !aiResponse ||
            !Array.isArray(aiResponse.questions) ||
            aiResponse.questions.length === 0
        ) {
            return res.status(502).json({
                message: "AI service did not return valid questions"
            });
        }

        // Validate and prepare questions
        const questions = aiResponse.questions.map(question => ({
            questionId: question.questionId,
            questionText: question.questionText
        }));

        const invalidQuestion = questions.some(
            question =>
                !question.questionId ||
                typeof question.questionId !== "string" ||
                !question.questionText ||
                typeof question.questionText !== "string"
        );

        if (invalidQuestion) {
            return res.status(502).json({
                message: "AI service returned invalid question format"
            });
        }

        // Save interview in MongoDB
        const interview = await Interview.create({
            userId: req.user.userId,
            topic,
            role,
            difficulty: selectedDifficulty,
            questions
        });

        res.status(201).json({
            message: "Interview started and questions generated successfully",
            interviewId: interview._id,
            topic: interview.topic,
            role: interview.role,
            difficulty: interview.difficulty,
            questions: interview.questions
        });

    } catch (error) {
        console.error("Start Interview Error:", error.message);

        res.status(502).json({
            message: "Failed to generate interview questions",
            error: error.message
        });
    }
};


// GET INTERVIEW DETAILS
const getInterviewById = async (req, res) => {
    try {
        const interviewId = req.params.id;

        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(400).json({
                message: "Invalid interview ID"
            });
        }

        const interview = await Interview.findById(interviewId);

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        if (interview.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to access this interview"
            });
        }

        res.status(200).json({
            message: "Interview details fetched successfully",
            interview
        });

    } catch (error) {
        console.error("Get Interview Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch interview details",
            error: error.message
        });
    }
};


// GET USER INTERVIEW HISTORY
const getInterviewHistory = async (req, res) => {
    try {
        const interviews = await Interview.find({
            userId: req.user.userId
        }).sort({ createdAt: -1 });

        res.status(200).json({
            message: "Interview history fetched successfully",
            totalInterviews: interviews.length,
            interviews
        });

    } catch (error) {
        console.error("Interview History Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch interview history",
            error: error.message
        });
    }
};


// SUBMIT INTERVIEW ANSWER
const submitAnswer = async (req, res) => {
    try {
        const { id } = req.params;
        const { questionId, answerText } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid interview ID"
            });
        }

        if (
            !questionId ||
            typeof questionId !== "string" ||
            !answerText ||
            typeof answerText !== "string" ||
            !answerText.trim()
        ) {
            return res.status(400).json({
                message: "Please provide question ID and answer"
            });
        }

        const interview = await Interview.findById(id);

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        if (interview.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to submit this answer"
            });
        }

        if (interview.status === "Completed") {
            return res.status(400).json({
                message: "This interview is already completed"
            });
        }

        // Find question using AI-generated questionId
        const question = interview.questions.find(
            q => q.questionId === questionId
        );

        if (!question) {
            return res.status(404).json({
                message: "Question not found in this interview"
            });
        }

        question.answerText = answerText.trim();

        await interview.save();

        res.status(200).json({
            message: "Answer submitted successfully",
            interviewId: interview._id,
            question: {
                questionId: question.questionId,
                questionText: question.questionText,
                answerText: question.answerText
            }
        });

    } catch (error) {
        console.error("Submit Answer Error:", error.message);

        res.status(500).json({
            message: "Failed to submit answer",
            error: error.message
        });
    }
};


module.exports = {
    startInterview,
    getInterviewById,
    getInterviewHistory,
    submitAnswer
};
