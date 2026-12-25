
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const Interview = require("../models/Interview");

const {
    generateQuestions,
    uploadDocument,
    evaluateAnswer
} = require("../services/aiService");

// UPLOAD INTERVIEW MATERIAL
const uploadInterviewMaterial = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF or DOCX file."
            });
        }

        const extension = require("path")
            .extname(req.file.originalname)
            .toLowerCase();

        if (![".pdf", ".docx"].includes(extension)) {
            return res.status(400).json({
                message: "Only PDF and DOCX files are supported."
            });
        }

        const documentId = randomUUID();

        const result = await uploadDocument(
            req.file,
            req.user.userId,
            documentId
        );

        res.status(200).json({
            message: "Interview material uploaded successfully.",
            documentId,
            filename: result.filename,
            totalChunks: result.total_chunks
        });

    } catch (error) {
        console.error("Upload Material Error:", error.message);

        res.status(502).json({
            message: "Failed to process interview material.",
            error: error.message
        });
    }
};


// START INTERVIEW AND GENERATE QUESTIONS
const startInterview = async (req, res) => {
    try {
        const { topic, role, difficulty, documentId } = req.body;

        if (
            typeof topic !== "string" ||
            !topic.trim() ||
            typeof role !== "string" ||
            !role.trim()
        ) {
            return res.status(400).json({
                message: "Please provide valid topic and interview role"
            });
        }

        const selectedDifficulty = difficulty || "Medium";

        if (!["Easy", "Medium", "Hard"].includes(selectedDifficulty)) {
            return res.status(400).json({
                message: "Difficulty must be Easy, Medium, or Hard"
            });
        }

        const aiResponse = await generateQuestions(
    topic.trim(),
    role.trim(),
    selectedDifficulty,
    req.user.userId,
    documentId || null
);

        if (
            !aiResponse ||
            !Array.isArray(aiResponse.questions) ||
            aiResponse.questions.length === 0
        ) {
            return res.status(502).json({
                message: "AI service did not return valid questions"
            });
        }

        const invalidQuestion = aiResponse.questions.some(question =>
            !question ||
            typeof question.questionId !== "string" ||
            !question.questionId.trim() ||
            typeof question.questionText !== "string" ||
            !question.questionText.trim()
        );

        if (invalidQuestion) {
            return res.status(502).json({
                message: "AI service returned invalid question data"
            });
        }

        const questions = aiResponse.questions.map(question => ({
            questionId: question.questionId.trim(),
            questionText: question.questionText.trim()
        }));

        const questionIds = questions.map(q => q.questionId);
        const uniqueQuestionIds = new Set(questionIds);

        if (uniqueQuestionIds.size !== questionIds.length) {
            return res.status(502).json({
                message: "AI service returned duplicate question IDs"
            });
        }

        const interview = await Interview.create({
            userId: req.user.userId,
            topic: topic.trim(),
            uploadedDocumentId: documentId || null,
            role: role.trim(),
            difficulty: selectedDifficulty,
            questions
        });

        res.status(201).json({
            message: "Interview started and questions generated successfully",
            interviewId: interview._id,
            topic: interview.topic,
            role: interview.role,
            difficulty: interview.difficulty,
            status: interview.status,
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


// SUBMIT ANSWER AND EVALUATE USING GEMINI
const submitAnswer = async (req, res) => {
    try {
        const { id } = req.params;
        const { questionId, answerText } = req.body;

        // Validate interview ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid interview ID"
            });
        }

        // Validate answer details
        if (
            typeof questionId !== "string" ||
            !questionId.trim() ||
            typeof answerText !== "string" ||
            !answerText.trim()
        ) {
            return res.status(400).json({
                message: "Please provide question ID and answer"
            });
        }

        // Find interview
        const interview = await Interview.findById(id);

        if (!interview) {
            return res.status(404).json({
                message: "Interview not found"
            });
        }

        // Check ownership
        if (interview.userId.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You are not authorized to submit this answer"
            });
        }

        // Check interview status
        if (interview.status === "Completed") {
            return res.status(400).json({
                message: "This interview is already completed"
            });
        }

        // Find question
        const question = interview.questions.find(
            q => q.questionId === questionId.trim()
        );

        if (!question) {
            return res.status(404).json({
                message: "Question not found in this interview"
            });
        }

        // Save candidate answer first
        question.answerText = answerText.trim();
        question.feedback = "";
        question.score = 0;

        await interview.save();

        // Call Python AI service for evaluation
        let evaluation;

        try {
            evaluation = await evaluateAnswer(
                question.questionText,
                question.answerText,
                interview.topic,
                interview.role,
                interview.difficulty
            );

        } catch (error) {
            console.error("Answer Evaluation Error:", error.message);

            return res.status(502).json({
                message: "Answer saved, but AI evaluation failed. Please retry.",
                interviewId: interview._id,
                questionId: question.questionId
            });
        }

        // Validate evaluation response
        if (
            !evaluation ||
            !Number.isInteger(evaluation.score) ||
            evaluation.score < 0 ||
            evaluation.score > 10 ||
            typeof evaluation.feedback !== "string" ||
            !evaluation.feedback.trim()
        ) {
            return res.status(502).json({
                message: "AI service returned invalid evaluation data"
            });
        }

        // Save evaluation result
        question.score = evaluation.score;
        question.feedback = evaluation.feedback.trim();

        // Check whether all questions are evaluated
        const allQuestionsEvaluated =
            interview.questions.length > 0 &&
            interview.questions.every(
                q =>
                    q.answerText &&
                    q.answerText.trim().length > 0 &&
                    q.feedback &&
                    q.feedback.trim().length > 0
            );

        // Calculate overall score and complete interview
        if (allQuestionsEvaluated) {
            const totalScore = interview.questions.reduce(
                (total, q) => total + q.score,
                0
            );

            interview.overallScore = Number(
                (totalScore / interview.questions.length).toFixed(2)
            );

            interview.status = "Completed";
        }

        // Save final changes
        await interview.save();

        res.status(200).json({
            message: "Answer submitted and evaluated successfully",
            interviewId: interview._id,
            status: interview.status,
            question: {
                questionId: question.questionId,
                questionText: question.questionText,
                answerText: question.answerText,
                feedback: question.feedback,
                score: question.score,
                maxScore: 10
            },
            overallScore: interview.overallScore,
            allQuestionsEvaluated
        });

    } catch (error) {
        console.error("Submit Answer Error:", error.message);

        res.status(500).json({
            message: "Failed to submit and evaluate answer",
            error: error.message
        });
    }
};


// EXPORT CONTROLLERS
module.exports = {
    uploadInterviewMaterial,
    startInterview,
    getInterviewById,
    getInterviewHistory,
    submitAnswer
};
