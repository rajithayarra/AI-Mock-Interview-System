const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    startInterview,
    getInterviewById,
    getInterviewHistory,
    submitAnswer
} = require("../controllers/interviewController");

// Start a new interview
router.post("/start", protect, startInterview);

// Get interview history
router.get("/history", protect, getInterviewHistory);

// Submit an interview answer
router.post("/:id/answer", protect, submitAnswer);

// Get interview details
router.get("/:id", protect, getInterviewById);

module.exports = router;