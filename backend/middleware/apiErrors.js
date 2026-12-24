const apiNotFound = (req, res) => {
    res.status(404).json({
        error: { code: "NOT_FOUND", message: "API endpoint not found" }
    });
};

const apiErrorHandler = (error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            error: { code: "INVALID_JSON", message: "Request body must contain valid JSON" }
        });
    }

    console.error("Unexpected server error:", error);
    return res.status(500).json({
        error: { code: "INTERNAL_SERVER_ERROR", message: "An unexpected server error occurred" }
    });
};

module.exports = { apiErrorHandler, apiNotFound };
