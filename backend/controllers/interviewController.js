const mongoose = require("mongoose");
const Interview = require("../models/Interview");

// START NEW INTERVIEW
const startInterview = async (req, res) => {
    try {
        const { role, difficulty } = req.body;

        if (!role) {
            return res.status(400).json({
                message: "Please provide an interview role"
            });
        }

        const interview = await Interview.create({
            userId: req.user.userId,
            role,
            difficulty: difficulty || "Medium"
        });

        res.status(201).json({
            message: "Interview started successfully",
            interview
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to start interview",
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

        if (!questionId || !answerText) {
            return res.status(400).json({
                message: "Please provide question ID and answer"
            });
        }

        if (!mongoose.isValidObjectId(questionId)) {
            return res.status(400).json({
                message: "Invalid question ID"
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

        const question = interview.questions.id(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found in this interview"
            });
        }

        question.answerText = answerText;

        await interview.save();

        res.status(200).json({
            message: "Answer submitted successfully",
            interviewId: interview._id,
            question: {
                questionId: question._id,
                questionText: question.questionText,
                answerText: question.answerText
            }
        });

    } catch (error) {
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