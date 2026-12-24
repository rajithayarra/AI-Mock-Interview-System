
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true,
            unique: true
        },

        password: {
            type: String,
            required: true
        },

        college: {
            type: String,
            default: ""
        },

        experience: {
            type: String,
            default: "Fresher"
        },

        education: {
            type: String,
            default: "Bachelor's Degree"
        },

        role: {
            type: String,
            default: "user"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
