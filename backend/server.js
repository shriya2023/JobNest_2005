const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const Application = require("./models/Application");
const applicationRoutes = require("./routes/ApplicationRoutes");
const { apiErrorHandler, apiNotFound } = require("./middleware/apiErrors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/", (req, res, next) => {
    next();
});

app.use("/api/applications", applicationRoutes);

// Home API
app.get("/", (req, res) => {
    res.send("CareerTrack API is running!");
});

app.use("/api", apiNotFound);
app.use(apiErrorHandler);

// Database
connectDB();

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});