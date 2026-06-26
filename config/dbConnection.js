// backend/config/dbConnection.js

import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config(); // Load .env variables

// ✅ Use MONGODB_URI directly from .env
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("❌ MONGODB_URI not set in .env");
  process.exit(1);
}

console.log("🔍 Connecting with URI:", uri);

export default async function dbConnection() {
  try {
    await mongoose.connect(uri); // use default options
    console.log("✅ MongoDB connected");

    mongoose.connection.on("error", (err) =>
      console.error("❌ MongoDB error:", err)
    );
    mongoose.connection.on("disconnected", () =>
      console.warn("⚠️ MongoDB disconnected")
    );

    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("💥 MongoDB disconnected due to app termination");
      process.exit(0);
    });
  } catch (err) {
    console.error("❌ Failed to connect to MongoDB:", err);
    process.exit(1);
  }
}

// ✅ Optional: Export URI for session store use
export { uri };
