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
const stringFields = ["location", "jobLink", "notes"];

const sendError = (res, status, code, message) => {
    return res.status(status).json({ error: { code, message } });
};

const isHttpUrl = (value) => {
    if (typeof value !== "string" || value.trim() === "") return false;

    try {
        const url = new URL(value.trim());
        return ["http:", "https:"].includes(url.protocol) && Boolean(url.hostname);
    } catch {
        return false;
    }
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

    for (const field of stringFields) {
        if (Object.prototype.hasOwnProperty.call(body, field) &&
            typeof body[field] !== "string") {
            return `${field} must be a string`;
        }
    }

    if (Object.prototype.hasOwnProperty.call(body, "status") &&
        (typeof body.status !== "string" || !allowedStatuses.has(body.status))) {
        return "Status must be Applied, Interview, Selected, or Rejected";
    }

    if (Object.prototype.hasOwnProperty.call(body, "appliedDate") &&
        body.appliedDate !== null &&
        (typeof body.appliedDate !== "string" ||
            Number.isNaN(Date.parse(body.appliedDate)))) {
        return "appliedDate must be a valid date";
    }

    if (Object.prototype.hasOwnProperty.call(body, "jobLink") &&
        body.jobLink.trim() !== "" &&
        !isHttpUrl(body.jobLink)) {
        return "jobLink must be a valid HTTP or HTTPS URL";
    }

    return null;
};

const getValidationError = (error) => {
    if (error.name === "ValidationError") {
        const fields = Object.keys(error.errors || {});
        return {
            code: "VALIDATION_ERROR",
            message: "Application data is invalid",
            ...(fields.length ? { fields } : {})
        };
    }
    if (error.name === "CastError") {
        return { code: "VALIDATION_ERROR", message: "Application data is invalid" };
    }
    return null;
};

const logError = (operation, error) => {
    console.error(`Unable to ${operation} application(s):`, error);
};

const sendInternalError = (res, operation, error) => {
    logError(operation, error);
    const messages = {
        retrieve: "Unable to retrieve applications",
        create: "Unable to create application",
        update: "Unable to update application",
        delete: "Unable to delete application"
    };
    return sendError(res, 500, "INTERNAL_SERVER_ERROR", messages[operation]);
};

const buildApplicationData = (body) => {
    return Object.fromEntries(
        [...allowedFields]
            .filter((field) => Object.prototype.hasOwnProperty.call(body, field))
            .map((field) => [field, body[field]])
    );
};

const isValidId = (id) => /^[a-f\d]{24}$/i.test(id);

// GET: Get all applications
router.get("/", async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        sendInternalError(res, "retrieve", error);
    }
});

// POST: Add new application
router.post("/", async (req, res) => {
    const validationError = validateApplication(req.body, true);
    if (validationError) {
        return sendError(res, 400, "VALIDATION_ERROR", validationError);
    }

    try {
        const application = new Application(buildApplicationData(req.body));
        const savedApplication = await application.save();
        res.status(201).json(savedApplication);
    } catch (error) {
        const validation = getValidationError(error);
        if (validation) {
            return res.status(400).json({ error: validation });
        }
        sendInternalError(res, "create", error);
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
            buildApplicationData(req.body),
            { new: true, runValidators: true }
        );

        if (!updatedApplication) {
            return sendError(res, 404, "NOT_FOUND", "Application not found");
        }

        res.status(200).json(updatedApplication);
    } catch (error) {
        const validation = getValidationError(error);
        if (validation) {
            return res.status(400).json({ error: validation });
        }
        sendInternalError(res, "update", error);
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
        sendInternalError(res, "delete", error);
    }
});

module.exports = router;