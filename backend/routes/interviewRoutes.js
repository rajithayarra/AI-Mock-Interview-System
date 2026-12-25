
const express = require("express");
const multer = require("multer");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    uploadInterviewMaterial,
    startInterview,
    getInterviewById,
    getInterviewHistory,
    submitAnswer
} = require("../controllers/interviewController");

// Multer configuration
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    },
    fileFilter: (req, file, cb) => {
        const path = require("path");
        const extension = path.extname(file.originalname).toLowerCase();

        if ([".pdf", ".docx"].includes(extension)) {
            return cb(null, true);
        }

        cb(new Error("Only PDF and DOCX files are supported."));
    }
});

// Upload interview material
router.post(
    "/upload-material",
    protect,
    upload.single("file"),
    uploadInterviewMaterial
);

// Start a new interview
router.post("/start", protect, startInterview);

// Get interview history
router.get("/history", protect, getInterviewHistory);

// Submit an interview answer
router.post("/:id/answer", protect, submitAnswer);

// Get interview details
router.get("/:id", protect, getInterviewById);

module.exports = router;
