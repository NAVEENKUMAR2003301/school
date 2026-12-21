import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import app from "../src/app.js";
import Teacher from "../src/models/Teacher.js";
import Student from "../src/models/Student.js";
import Setting from "../src/models/Setting.js";
import { SEED_STUDENTS, DEFAULT_TEACHERS } from "../src/data/seed.js";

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
  cached.conn = await cached.promise;
  return cached.conn;
}

// ── Seed once per instance
let seeded = global._seeded || false;

async function seedIfNeeded() {
  if (seeded) return;
  try {
    const teacherCount = await Teacher.countDocuments();
    if (teacherCount === 0) {
      for (const [id, t] of Object.entries(DEFAULT_TEACHERS)) {
        await Teacher.create({
          classId: Number(id),
          name: t.name,
          passwordHash: await bcrypt.hash(t.password, 12),
        });
      }
      console.log("🌱 Seeded teachers (serverless)");
    }

    const studentCount = await Student.countDocuments();
    if (studentCount === 0) {
      const docs = [];
      for (const [cls, list] of Object.entries(SEED_STUDENTS)) {
        list.forEach(([en, ta], idx) => {
          docs.push({
            classId: Number(cls),
            roll: idx + 1,
            name: { en, ta },
          });
        });
      }
      await Student.insertMany(docs);
      console.log("🌱 Seeded students (serverless)");
    }

    const hm = await Setting.findOne({ key: "hm_password" });
    if (!hm) {
      await Setting.create({
        key: "hm_password",
        value: await bcrypt.hash(
          process.env.HM_DEFAULT_PASSWORD || "hm1234",
          12
        ),
      });
      console.log("🌱 Seeded HM password (serverless)");
    }
  } catch (e) {
    console.error("Seed failed:", e.message);
  }
  seeded = true;
  global._seeded = true;
}

export default async function handler(req, res) {
  try {
    await connectDB();
    await seedIfNeeded();
  } catch (err) {
    console.error("❌ DB connect failed:", err.message);
    return res
      .status(500)
      .json({ message: "Database unavailable. Try again." });
  }
  return app(req, res);
}