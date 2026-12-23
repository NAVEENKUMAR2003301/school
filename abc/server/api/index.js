import mongoose from "mongoose";

import app from "../src/app.js";
import { bootstrap } from "../src/data/bootstrap.js";

// ── Cached MongoDB connection across serverless invocations
let cached = global._mongoose;
if (!cached) cached = global._mongoose = { conn: null, promise: null };

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URI, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null; // let the next request retry
    throw e;
  }
  return cached.conn;
}

// ── Seed once per instance (retried if it fails)
let seeded = false;

export default async function handler(req, res) {
  try {
    await connectDB();
  } catch (err) {
    console.error("❌ DB connect failed:", err.message);
    return res.status(500).json({ message: "Database unavailable. Try again." });
  }
  if (!seeded) {
    try {
      await bootstrap();
      seeded = true;
    } catch (e) {
      console.error("Seed failed:", e.message);
    }
  }
  return app(req, res);
}
