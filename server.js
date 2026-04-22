require('dotenv').config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const { protect } = require("./backend/middleware/authmiddle");
const connectDB = require("./backend/config/db");
const cors = require("cors");

// Route imports
const authRoutes = require("./backend/routes/authRoutes");
const courseRoutes = require("./backend/routes/courseRoutes");
const enrollmentRoutes = require("./backend/routes/enrollmentRoutes");
const quizRoutes = require("./backend/routes/quizRoutes");
const certificateRoutes = require("./backend/routes/certificateRoutes");
const adminRoutes = require("./backend/routes/adminRoutes");

const app = express();

// ✅ FIXED: Ensure environment variables are loaded
if (!process.env.MONGO_URI) {
  console.error("❌ FATAL: MONGO_URI environment variable not set in .env file");
  process.exit(1);
}

// Middleware (Set up BEFORE routes)
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

app.use(cors({
  origin: "http://127.0.0.1:5500", // allow your frontend origin
  credentials: true                // if you plan to use cookies later
}));

// ✅ Serve frontend from backend/public (correct path)
app.use(express.static(path.join(__dirname, "backend/public")));

// ✅ Serve uploaded videos from root /uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Serve backend uploads for legacy routes
app.use("/backend/uploads", express.static(path.join(__dirname, "backend/uploads")));

// API Routes  
app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/admin", adminRoutes);

// ✅ SPA fallback: serve index.html from CORRECT path
app.get(/^(?!\/api).*/, (req, res) => {
  try {
    res.sendFile(path.join(__dirname, "backend/public", "index.html"));
  } catch (err) {
    console.error("❌ Error serving index.html:", err);
    res.status(500).json({ error: "Failed to serve page" });
  }
});

// ✅ FIXED: Global error handler MUST be last
app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err);
  console.error("Error stack:", err.stack);
  
  // Don't expose sensitive errors to client
  const message = process.env.NODE_ENV === "development" ? err.message : "Server error occurred";
  res.status(err.status || 500).json({
    error: "Server error",
    message: message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  });
});

// ✅ FIXED: Start server only after DB connection succeeds
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect DB first - AWAIT the connection
    await connectDB();
    console.log("✅ Database connected successfully");
    
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
      console.log(`📡 Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (err) {
    console.error("❌ FATAL: Failed to start server:", err.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Promise Rejection:", err);
  process.exit(1);
});

startServer();