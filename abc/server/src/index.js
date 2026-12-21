import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";

import { connectDB } from "./config/db.js";
import Teacher from "./models/Teacher.js";
import Student from "./models/Student.js";
import Setting from "./models/Setting.js";
import { SEED_STUDENTS, DEFAULT_TEACHERS } from "./data/seed.js";

import authRoutes from "./routes/auth.js";
import classRoutes from "./routes/classes.js";
import teacherRoutes from "./routes/teachers.js";
import studentRoutes from "./routes/students.js";
import attendanceRoutes from "./routes/attendance.js";
import settingRoutes from "./routes/settings.js";
import uploadRoutes from "./routes/upload.js";
import { apiLimiter } from "./middleware/rateLimit.js";

const app = express();
app.set("trust proxy", 1);

// ── Security headers ──────────────────────────────────────────
// crossOriginResourcePolicy allows the frontend origin to fetch
// Cloudinary images without a CORP block.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ── CORS ──────────────────────────────────────────────────────
// CLIENT_ORIGIN is a comma-separated list, e.g.
//   http://localhost:5173,https://school.example.com
app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(","),
    credentials: true,
  })
);

// ── Body parsers ──────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// ── Rate limiting (all /api routes) ───────────────────────────
app.use("/api", apiLimiter);

// ── Health check ──────────────────────────────────────────────
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/upload", uploadRoutes);

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ message: `Not found: ${req.path}` })
);

// ── Global error handler ──────────────────────────────────────
// Handles:
//   • Multer errors (file too large, unexpected field, …) → 400
//   • fileFilter rejections (wrong MIME, GIF, SVG, …)     → 400
//   • Cloudinary errors                                   → 500
//   • Anything else                                        → 500
app.use((err, _req, res, _next) => {
  console.error("💥", err);

  // Multer's own errors: LIMIT_FILE_SIZE, LIMIT_UNEXPECTED_FILE, etc.
  if (err.name === "MulterError") {
    // Give a friendlier message for common cases
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "File too large. Maximum size is 10 MB.",
      });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        message: `Unexpected file field "${err.field}". Expected "photo".`,
      });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({
        message: "Only one file can be uploaded at a time.",
      });
    }
    return res.status(400).json({ message: err.message });
  }

  // fileFilter errors (thrown from our upload.js middleware)
  const m = String(err.message || "");
  if (
    m.includes("not supported") ||
    m.includes("Only image") ||
    m.includes("Only images") ||
    m.includes("too large") ||
    m.includes("not allowed") ||
    m.includes("GIF") ||
    m.includes("SVG")
  ) {
    return res.status(400).json({ message: m });
  }

  // Everything else → 500 with message if available
  const status = err.status || 500;
  res.status(status).json({ message: err.message || "Server error" });
});

// ── Seed on first boot ────────────────────────────────────────
async function seedIfEmpty() {
  // 1. Teachers (8 classes)
  const teacherCount = await Teacher.countDocuments();
  if (teacherCount === 0) {
    console.log("🌱 Seeding teachers...");
    for (const [id, t] of Object.entries(DEFAULT_TEACHERS)) {
      await Teacher.create({
        classId: Number(id),
        name: t.name,
        passwordHash: await bcrypt.hash(t.password, 12),
      });
    }
  }

  // 2. Students (10 per class)
  const studentCount = await Student.countDocuments();
  if (studentCount === 0) {
    console.log("🌱 Seeding students...");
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
  }

  // 3. HM password
  const hm = await Setting.findOne({ key: "hm_password" });
  if (!hm) {
    console.log("🌱 Seeding HM password...");
    await Setting.create({
      key: "hm_password",
      value: await bcrypt.hash(process.env.HM_DEFAULT_PASSWORD || "hm1234", 12),
    });
  }
}

// ── Start ─────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

(async () => {
  await connectDB();
  await seedIfEmpty();
  app.listen(PORT, () =>
    console.log(`🚀 API on http://localhost:${PORT}`)
  );
})();