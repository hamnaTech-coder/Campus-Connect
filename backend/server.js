const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB (reused between requests, retried after a failure)
let connection = null;

function connectDB() {
    if (mongoose.connection.readyState === 1) return Promise.resolve();

    if (!connection) {
        connection = mongoose
            .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
            .finally(() => { connection = null; });
    }
    return connection;
}

app.use("/api/auth", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB Connection Error:", error.message);
        res.status(500).json({ message: "Database connection failed" });
    }
}, authRoutes);

app.get("/", (req, res) => {
    res.send("Campus Connect Backend is Running!");
});

// Export app for Vercel
module.exports = app;

// Local development only
if (require.main === module) {
    app.listen(process.env.PORT || 5000, () => {
        console.log("Server running on port 5000");
    });
}
