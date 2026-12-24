const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const express = require("express");

const Application = require("../models/Application");
const applicationRoutes = require("./ApplicationRoutes");
const { apiErrorHandler, apiNotFound } = require("../middleware/apiErrors");

const validId = "64b000000000000000000001";

const startApi = async (overrides = {}) => {
    const app = express();
    app.use(express.json());
    app.use("/api/applications", applicationRoutes);
    app.use("/api", apiNotFound);
    app.use(apiErrorHandler);

    const originals = {
        find: Object.getOwnPropertyDescriptor(Application, "find"),
        findByIdAndUpdate: Object.getOwnPropertyDescriptor(Application, "findByIdAndUpdate"),
        findByIdAndDelete: Object.getOwnPropertyDescriptor(Application, "findByIdAndDelete"),
        save: Object.getOwnPropertyDescriptor(Application.prototype, "save")
    };
    const calls = {};

    Application.find = overrides.find || (() => ({
        sort: async () => [{ _id: validId, company: "Acme", position: "Engineer" }]
    }));
    Application.findByIdAndUpdate = overrides.findByIdAndUpdate ||
        (async (id, updates, options) => {
            calls.update = { id, updates, options };
            return { _id: id, ...updates };
        });
    Application.findByIdAndDelete = overrides.findByIdAndDelete ||
        (async (id) => ({ _id: id }));
    Application.prototype.save = overrides.save || async function save() {
        calls.saved = this.toObject();
        return this.toObject();
    };

    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const address = server.address();

    return {
        calls,
        request: (path, options = {}) => fetch(`http://127.0.0.1:${address.port}${path}`, options),
        close: async () => {
            await new Promise((resolve, reject) => {
                server.close((error) => error ? reject(error) : resolve());
            });
            for (const [key, descriptor] of Object.entries(originals)) {
                const target = key === "save" ? Application.prototype : Application;
                const property = key === "save" ? "save" : key;
                if (descriptor) {
                    Object.defineProperty(target, property, descriptor);
                } else {
                    delete target[property];
                }
            }
        }
    };
};

const withApi = async (overrides, run) => {
    const api = await startApi(overrides);
    try {
        await run(api);
    } finally {
        await api.close();
    }
};

const jsonRequest = (method, body) => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});

test("GET returns applications in the existing response format", async () => {
    await withApi({}, async ({ request }) => {
        const response = await request("/api/applications");
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), [
            { _id: validId, company: "Acme", position: "Engineer" }
        ]);
    });
});

test("POST rejects missing and invalid application fields with consistent errors", async () => {
    const invalidBodies = [
        [{ position: "Engineer" }, /company is required/],
        [{ company: "Acme", position: " " }, /position must be a non-empty string/],
        [{ company: "Acme", position: "Engineer", status: "Pending" }, /Status must be/],
        [{ company: "Acme", position: "Engineer", jobLink: "ftp://example.com" }, /jobLink must be/],
        [{ company: "Acme", position: "Engineer", jobLink: 42 }, /jobLink must be/],
        [{ company: "Acme", position: "Engineer", appliedDate: "not-a-date" }, /appliedDate must be/],
        [{ company: "Acme", position: "Engineer", unexpected: "value" }, /Unexpected field/]
    ];

    await withApi({}, async ({ request }) => {
        for (const [body, expectedMessage] of invalidBodies) {
            const response = await request("/api/applications", jsonRequest("POST", body));
            const result = await response.json();
            assert.equal(response.status, 400);
            assert.equal(result.error.code, "VALIDATION_ERROR");
            assert.match(result.error.message, expectedMessage);
        }
    });
});

test("malformed JSON returns the standard JSON error response", async () => {
    await withApi({}, async ({ request }) => {
        const response = await request("/api/applications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "null"
        });
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), {
            error: {
                code: "INVALID_JSON",
                message: "Request body must contain valid JSON"
            }
        });
    });
});

test("POST accepts valid application fields and an empty jobLink", async () => {
    await withApi({}, async ({ request, calls }) => {
        const response = await request(
            "/api/applications",
            jsonRequest("POST", {
                company: "Acme",
                position: "Engineer",
                status: "Interview",
                jobLink: "",
                notes: "Follow up"
            })
        );
        const result = await response.json();

        assert.equal(response.status, 201);
        assert.equal(result.company, "Acme");
        assert.equal(result.status, "Interview");
        assert.equal(result.jobLink, "");
        assert.equal(calls.saved.company, "Acme");
        assert.equal(Object.hasOwn(calls.saved, "unexpected"), false);
    });
});

test("PUT validates IDs and fields, returns 404 for missing records, and preserves success shape", async () => {
    let updateCalls = 0;
    await withApi({
        findByIdAndUpdate: async (id, updates, options) => {
            updateCalls += 1;
            assert.equal(id, validId);
            assert.deepEqual(updates, { status: "Selected" });
            assert.deepEqual(options, { new: true, runValidators: true });
            return { _id: id, company: "Acme", position: "Engineer", ...updates };
        }
    }, async ({ request }) => {
        const invalidId = await request(
            "/api/applications/not-an-id",
            jsonRequest("PUT", { status: "Selected" })
        );
        assert.equal(invalidId.status, 400);
        assert.equal((await invalidId.json()).error.code, "VALIDATION_ERROR");

        const unknownField = await request(
            `/api/applications/${validId}`,
            jsonRequest("PUT", { status: "Selected", isAdmin: true })
        );
        assert.equal(unknownField.status, 400);
        assert.equal(updateCalls, 0);

        const response = await request(
            `/api/applications/${validId}`,
            jsonRequest("PUT", { status: "Selected" })
        );
        assert.equal(response.status, 200);
        assert.equal((await response.json()).status, "Selected");
        assert.equal(updateCalls, 1);
    });

    await withApi({
        findByIdAndUpdate: async () => null
    }, async ({ request }) => {
        const response = await request(
            `/api/applications/${validId}`,
            jsonRequest("PUT", { status: "Rejected" })
        );
        assert.equal(response.status, 404);
        assert.deepEqual(await response.json(), {
            error: { code: "NOT_FOUND", message: "Application not found" }
        });
    });
});

test("DELETE validates IDs, returns 404 when absent, and preserves success response", async () => {
    await withApi({}, async ({ request }) => {
        const invalidId = await request("/api/applications/invalid", { method: "DELETE" });
        assert.equal(invalidId.status, 400);
        assert.equal((await invalidId.json()).error.code, "VALIDATION_ERROR");

        const success = await request(`/api/applications/${validId}`, { method: "DELETE" });
        assert.equal(success.status, 200);
        assert.deepEqual(await success.json(), { message: "Application deleted successfully" });
    });

    await withApi({
        findByIdAndDelete: async () => null
    }, async ({ request }) => {
        const response = await request(`/api/applications/${validId}`, { method: "DELETE" });
        assert.equal(response.status, 404);
        assert.equal((await response.json()).error.code, "NOT_FOUND");
    });
});

test("database failures return generic API errors without exposing internals", async () => {
    await withApi({
        find: () => {
            throw new Error("private database connection detail");
        }
    }, async ({ request }) => {
        const response = await request("/api/applications");
        const result = await response.json();

        assert.equal(response.status, 500);
        assert.deepEqual(result, {
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Unable to retrieve applications"
            }
        });
        assert.equal(JSON.stringify(result).includes("private database"), false);
    });
});

test("Application schema accepts blank and HTTP(S) job links but rejects other protocols", async () => {
    const valid = new Application({
        company: "Acme",
        position: "Engineer",
        jobLink: "https://example.com/jobs/1"
    });
    assert.equal(valid.validateSync(), undefined);

    const blank = new Application({
        company: "Acme",
        position: "Engineer",
        jobLink: ""
    });
    assert.equal(blank.validateSync(), undefined);

    const invalid = new Application({
        company: "Acme",
        position: "Engineer",
        jobLink: "javascript:alert(1)"
    });
    assert.equal(invalid.validateSync().errors.jobLink.message,
        "jobLink must be a valid HTTP or HTTPS URL");
});
