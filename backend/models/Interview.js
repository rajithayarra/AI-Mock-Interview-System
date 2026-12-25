
const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        topic: {
            type: String,
            required: true
        },

uploadedDocumentId: {
    type: String,
    default: null
},

        role: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Medium"
        },

        status: {
            type: String,
            enum: ["In Progress", "Completed"],
            default: "In Progress"
        },

        questions: [
            {
                questionId: {
                    type: String,
                    required: true
                },

                questionText: {
                    type: String,
                    required: true
                },

                answerText: {
                    type: String,
                    default: ""
                },

                feedback: {
                    type: String,
                    default: ""
                },

                score: {
                    type: Number,
                    default: 0
                }
            }
        ],

        overallScore: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Interview", interviewSchema);
