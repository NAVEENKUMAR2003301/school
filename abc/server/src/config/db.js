import mongoose from "mongoose";
import dns from "node:dns";

// Workaround: Node's c-ares DNS resolver on Windows fails SRV lookups
// (querySrv ECONNREFUSED) with Node 24. Use public DNS for SRV queries.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

export async function connectDB() {
  try {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error("MONGODB_URI is not set");
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 20,
    });
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }
}