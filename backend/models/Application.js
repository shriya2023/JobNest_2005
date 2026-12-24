const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
    company: {
        type: String,
        required: true,
        trim: true
    },
    position: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ["Applied", "Interview", "Selected", "Rejected"],
        default: "Applied"
    },
    appliedDate: {
        type: Date,
        default: Date.now
    },
    jobLink: {
        type: String,
        trim: true,
        validate: {
            validator: (value) => {
                if (!value) return true;

                try {
                    const url = new URL(value);
                    return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
                } catch {
                    return false;
                }
            },
            message: "jobLink must be a valid HTTP or HTTPS URL"
        }
    },
    notes: {
        type: String,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model("Application", applicationSchema);