const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Import authentication routes
const authRoutes = require("./routes/authRoutes");

// Import appointment routes
const appointmentRoutes = require("./routes/appointmentRoutes");

// Connect authentication routes
app.use("/api/auth", authRoutes);

// Connect appointment routes
app.use("/api/appointments", appointmentRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Doctor Appointment Booking Backend is running!");
});

// MongoDB connection
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("JWT_SECRET loaded:", !!process.env.JWT_SECRET);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
    });