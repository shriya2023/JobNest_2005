const express = require("express");
const router = express.Router();

const Application = require("../models/Application");

const allowedFields = new Set([
    "company",
    "position",
    "location",
    "status",
    "appliedDate",
    "jobLink",
    "notes"
]);
const allowedStatuses = new Set(["Applied", "Interview", "Selected", "Rejected"]);

const sendError = (res, status, code, message) => {
    return res.status(status).json({ error: { code, message } });
};

const validateApplication = (body, isCreate) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Request body must be an object";
    }

    if (!isCreate && Object.keys(body).length === 0) {
        return "Request body must not be empty";
    }

    const unexpectedField = Object.keys(body).find((field) => !allowedFields.has(field));
    if (unexpectedField) {
        return `Unexpected field: ${unexpectedField}`;
    }

    for (const field of ["company", "position"]) {
        if (isCreate && !Object.prototype.hasOwnProperty.call(body, field)) {
            return `${field} is required`;
        }
        if (Object.prototype.hasOwnProperty.call(body, field) &&
            (typeof body[field] !== "string" || body[field].trim() === "")) {
            return `${field} must be a non-empty string`;
        }
    }

    if (Object.prototype.hasOwnProperty.call(body, "status") &&
        !allowedStatuses.has(body.status)) {
        return "Status must be Applied, Interview, Selected, or Rejected";
    }

    if (Object.prototype.hasOwnProperty.call(body, "jobLink") && body.jobLink !== "") {
        if (typeof body.jobLink !== "string") {
            return "jobLink must be an HTTP or HTTPS URL";
        }

        try {
            const url = new URL(body.jobLink.trim());
            if (!["http:", "https:"].includes(url.protocol) || !url.hostname) {
                return "jobLink must be an HTTP or HTTPS URL";
            }
        } catch {
            return "jobLink must be an HTTP or HTTPS URL";
        }
    }

    return null;
};

const isValidId = (id) => /^[a-f\d]{24}$/i.test(id);

// GET: Get all applications
router.get("/", async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        sendError(res, 500, "INTERNAL_SERVER_ERROR", "Unable to retrieve applications");
    }
});

// POST: Add new application
router.post("/", async (req, res) => {
    const validationError = validateApplication(req.body, true);
    if (validationError) {
        return sendError(res, 400, "VALIDATION_ERROR", validationError);
    }

    try {
        const { company, position, location, status, appliedDate, jobLink, notes } = req.body;

        const application = new Application({
            company, position, location, status, appliedDate, jobLink, notes
        });

        const savedApplication = await application.save();
        res.status(201).json(savedApplication);
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return sendError(res, 400, "VALIDATION_ERROR", "Application data is invalid");
        }
        sendError(res, 500, "INTERNAL_SERVER_ERROR", "Unable to create application");
    }
});

// PUT: Update application
router.put("/:id", async (req, res) => {
    if (!isValidId(req.params.id)) {
        return sendError(res, 400, "VALIDATION_ERROR", "Application ID must be a valid ObjectId");
    }

    const validationError = validateApplication(req.body, false);
    if (validationError) {
        return sendError(res, 400, "VALIDATION_ERROR", validationError);
    }

    try {
        const updatedApplication = await Application.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedApplication) {
            return sendError(res, 404, "NOT_FOUND", "Application not found");
        }

        res.status(200).json(updatedApplication);
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return sendError(res, 400, "VALIDATION_ERROR", "Application data is invalid");
        }
        sendError(res, 500, "INTERNAL_SERVER_ERROR", "Unable to update application");
    }
});

// DELETE: Delete application
router.delete("/:id", async (req, res) => {
    if (!isValidId(req.params.id)) {
        return sendError(res, 400, "VALIDATION_ERROR", "Application ID must be a valid ObjectId");
    }

    try {
        const deletedApplication = await Application.findByIdAndDelete(req.params.id);

        if (!deletedApplication) {
            return sendError(res, 404, "NOT_FOUND", "Application not found");
        }

        res.status(200).json({ message: "Application deleted successfully" });
    } catch (error) {
        sendError(res, 500, "INTERNAL_SERVER_ERROR", "Unable to delete application");
    }
});

module.exports = router;