const assert = require("node:assert/strict");
const { afterEach, beforeEach, test } = require("node:test");
const express = require("express");
const Application = require("../models/Application");
const applicationRoutes = require("../routes/ApplicationRoutes");

const validId = "507f1f77bcf86cd799439011";
const savedApplication = {
    _id: validId,
    company: "Example Corp",
    position: "Engineer",
    status: "Applied"
};

let server;
let baseUrl;
let originalMethods;

beforeEach(async () => {
    originalMethods = {
        find: Application.find,
        save: Application.prototype.save,
        findByIdAndUpdate: Application.findByIdAndUpdate,
        findByIdAndDelete: Application.findByIdAndDelete
    };

    Application.find = () => ({ sort: async () => [savedApplication] });
    Application.prototype.save = async function () {
        return { ...this.toObject(), _id: validId };
    };
    Application.findByIdAndUpdate = async (_id, update) => ({ ...savedApplication, ...update });
    Application.findByIdAndDelete = async () => savedApplication;

    const app = express();
    app.use(express.json());
    app.use("/api/applications", applicationRoutes);
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}/api/applications`;
});

afterEach(async () => {
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
    Application.find = originalMethods.find;
    Application.prototype.save = originalMethods.save;
    Application.findByIdAndUpdate = originalMethods.findByIdAndUpdate;
    Application.findByIdAndDelete = originalMethods.findByIdAndDelete;
});

const request = async (path, method, body) => {
    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: body ? { "content-type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined
    });
    return { status: response.status, body: await response.json() };
};

test("GET, POST, PUT, and DELETE retain their successful behavior", async () => {
    const list = await request("", "GET");
    assert.equal(list.status, 200);
    assert.deepEqual(list.body, [savedApplication]);

    const created = await request("", "POST", {
        company: "Example Corp",
        position: "Engineer",
        status: "Interview",
        jobLink: "https://example.com/jobs/1"
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.company, "Example Corp");

    const updated = await request(`/${validId}`, "PUT", { location: "Remote" });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.location, "Remote");

    const deleted = await request(`/${validId}`, "DELETE");
    assert.equal(deleted.status, 200);
    assert.deepEqual(deleted.body, { message: "Application deleted successfully" });
});

test("POST validates required fields, status, jobLink, and unexpected fields", async () => {
    const invalidRequests = [
        { company: "Example Corp" },
        { company: "Example Corp", position: " " },
        { company: "Example Corp", position: "Engineer", status: "Pending" },
        { company: "Example Corp", position: "Engineer", jobLink: "ftp://example.com/job" },
        { company: "Example Corp", position: "Engineer", extra: true }
    ];

    for (const body of invalidRequests) {
        const response = await request("", "POST", body);
        assert.equal(response.status, 400);
        assert.equal(response.body.error.code, "VALIDATION_ERROR");
        assert.equal(typeof response.body.error.message, "string");
    }
});

test("PUT validates fields and rejects invalid ObjectIds", async () => {
    const invalidId = await request("/not-an-object-id", "PUT", { location: "Remote" });
    assert.equal(invalidId.status, 400);
    assert.equal(invalidId.body.error.code, "VALIDATION_ERROR");

    const invalidField = await request(`/${validId}`, "PUT", { company: "" });
    assert.equal(invalidField.status, 400);
    assert.equal(invalidField.body.error.code, "VALIDATION_ERROR");

    const emptyBody = await request(`/${validId}`, "PUT", {});
    assert.equal(emptyBody.status, 400);
    assert.deepEqual(emptyBody.body.error, {
        code: "VALIDATION_ERROR",
        message: "Request body must not be empty"
    });
});

test("DELETE rejects invalid ObjectIds", async () => {
    const response = await request("/invalid", "DELETE");
    assert.equal(response.status, 400);
    assert.deepEqual(response.body.error, {
        code: "VALIDATION_ERROR",
        message: "Application ID must be a valid ObjectId"
    });
});

test("API failures use the standard shape without exposing database errors", async () => {
    Application.find = () => {
        throw new Error("private database detail");
    };
    const failedGet = await request("", "GET");
    assert.equal(failedGet.status, 500);
    assert.deepEqual(failedGet.body.error, {
        code: "INTERNAL_SERVER_ERROR",
        message: "Unable to retrieve applications"
    });

    Application.findByIdAndUpdate = async () => null;
    const missingUpdate = await request(`/${validId}`, "PUT", { location: "Remote" });
    assert.equal(missingUpdate.status, 404);
    assert.deepEqual(missingUpdate.body.error, {
        code: "NOT_FOUND",
        message: "Application not found"
    });
});
