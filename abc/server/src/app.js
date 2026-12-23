import express from "express";
import "express-async-errors"; // send errors from async routes to the handler below
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.js";
import classRoutes from "./routes/classes.js";
import teacherRoutes from "./routes/teachers.js";
import studentRoutes from "./routes/students.js";
import attendanceRoutes from "./routes/attendance.js";
import settingRoutes from "./routes/settings.js";
import mediaRoutes from "./routes/media.js";
import uploadRoutes from "./routes/upload.js";
import { apiLimiter } from "./middleware/rateLimit.js";

const app = express();
app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ── CORS — comma-separated list, supports Vercel preview URLs
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (origins.includes(origin)) return cb(null, true);
      if (origins.includes("*")) return cb(null, true);
      if (origins.some((o) => o === "*" || origin.endsWith(".vercel.app"))) {
        return cb(null, true);
      }
      return cb(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) =>
  res.json({ ok: true, ts: Date.now() })
);

app.use("/api/auth", authRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/media", mediaRoutes);

// 404
app.use((req, res) =>
  res.status(404).json({ message: `Not found: ${req.path}` })
);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("💥", err);

  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ message: "File too large. Maximum size is 4 MB." });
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

  if (err.code === 11000) {
    return res.status(409).json({ message: "Roll number already exists in class" });
  }

  const m = String(err.message || "");
  if (
    m.includes("not supported") ||
    m.includes("Only image") ||
    m.includes("Only images") ||
    m.includes("too large") ||
    m.includes("not allowed") ||
    m.includes("GIF") ||
    m.includes("SVG") ||
    m.includes("CORS")
  ) {
    return res.status(400).json({ message: m });
  }

  const status = err.status || 500;
  res.status(status).json({ message: status < 500 ? err.message : "Server error" });
});

export default app;