const express = require("express");
const router = express.Router();

const Application = require("../models/Application");

// GET: Get all applications
router.get("/", async (req, res) => {
    try {
        const applications = await Application.find().sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Add new application
router.post("/", async (req, res) => {
    try {
        const { company, position, location, status, appliedDate, jobLink, notes } = req.body;

        if (!company || !position) {
            return res.status(400).json({
                message: "Company and position are required"
            });
        }

        const application = new Application({
            company, position, location, status, appliedDate, jobLink, notes
        });

        const savedApplication = await application.save();
        res.status(201).json(savedApplication);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT: Update application
router.put("/:id", async (req, res) => {
    try {
        const updatedApplication = await Application.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedApplication) {
            return res.status(404).json({ message: "Application not found" });
        }

        res.status(200).json(updatedApplication);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE: Delete application
router.delete("/:id", async (req, res) => {
    try {
        const deletedApplication = await Application.findByIdAndDelete(req.params.id);

        if (!deletedApplication) {
            return res.status(404).json({ message: "Application not found" });
        }

        res.status(200).json({ message: "Application deleted successfully" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;