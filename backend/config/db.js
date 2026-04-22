const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // ✅ Connection options with timeout and retry settings
    const options = {
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4 // Use IPv4 for better compatibility
    };

    console.log("🔄 Attempting to connect to MongoDB...");
    
    const conn = await mongoose.connect(process.env.MONGO_URI, options);
    
    console.log("✅ MongoDB Connected successfully");
    console.log(`📍 Connected to: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
    
    return conn;
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    console.error("Connection URI:", process.env.MONGO_URI?.substring(0, 50) + "...");
    console.error("Full error:", err);
    throw err; // Re-throw so the server startup can handle it
  }
};

// Optional: connection event listeners
mongoose.connection.on("connected", () => {
  console.log("✅ MongoDB connected (event listener)");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB error (event listener):", err.message);
});

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB disconnected");
});

// Handle connection timeout
mongoose.connection.on("timeout", () => {
  console.error("❌ MongoDB connection timeout");
});

process.on("SIGINT", async () => {
  try {
    await mongoose.connection.close();
    console.log("✅ MongoDB connection closed due to app termination");
  } catch (err) {
    console.error("❌ Error closing MongoDB connection:", err.message);
  }
  process.exit(0);
});

module.exports = connectDB;