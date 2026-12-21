import { Router } from "express";
import bcrypt from "bcryptjs";
import Teacher from "../models/Teacher.js";
import Setting from "../models/Setting.js";
import {
  signAccess,
  signRefresh,
  verifyRefresh,
  logAction,
} from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { handleValidation, body } from "../middleware/validate.js";

const router = Router();

const MAX_ATTEMPTS = Number(process.env.MAX_LOGIN_ATTEMPTS || 5);
const LOCK_MIN = Number(process.env.LOCKOUT_MINUTES || 15);

function lockStatus(attempts) {
  if (!attempts) return { locked: false };
  if (attempts.lockedUntil && attempts.lockedUntil > new Date()) {
    return { locked: true, until: attempts.lockedUntil };
  }
  return { locked: false };
}
function bumpAttempts(obj) {
  const count = (obj?.count || 0) + 1;
  if (count >= MAX_ATTEMPTS) {
    return {
      count,
      lockedUntil: new Date(Date.now() + LOCK_MIN * 60 * 1000),
    };
  }
  return { count, lockedUntil: null };
}

// POST /api/auth/teacher/login
router.post(
  "/teacher/login",
  loginLimiter,
  body("classId").isInt({ min: 1, max: 8 }),
  body("password").isString().isLength({ min: 1, max: 72 }),
  handleValidation,
  async (req, res) => {
    const { classId, password } = req.body;
    const teacher = await Teacher.findOne({ classId: Number(classId), isActive: true });
    if (!teacher) return res.status(404).json({ message: "Class not found" });

    const st = lockStatus(teacher.loginAttempts);
    if (st.locked)
      return res
        .status(429)
        .json({ message: "Account locked. Try later.", until: st.until });

    const ok = await bcrypt.compare(password, teacher.passwordHash);
    if (!ok) {
      teacher.loginAttempts = bumpAttempts(teacher.loginAttempts);
      await teacher.save();
      await logAction(req, "teacher_login_failed", `class:${classId}`);
      return res.status(401).json({ message: "Incorrect password" });
    }

    teacher.loginAttempts = { count: 0, lockedUntil: null };
    await teacher.save();

    const payload = { role: "teacher", classId: teacher.classId };
    const accessToken = signAccess(payload);
    const refreshToken = signRefresh(payload);
    await logAction(req, "teacher_login_ok", `class:${classId}`);

    res.json({
      accessToken,
      refreshToken,
      teacher: { classId: teacher.classId, name: teacher.name },
    });
  }
);

// POST /api/auth/hm/login
router.post(
  "/hm/login",
  loginLimiter,
  body("password").isString().isLength({ min: 1, max: 72 }),
  handleValidation,
  async (req, res) => {
    const { password } = req.body;
    const setting = await Setting.findOne({ key: "hm_password" });
    if (!setting) return res.status(500).json({ message: "Server not seeded" });

    const st = lockStatus(setting.loginAttempts);
    if (st.locked)
      return res.status(429).json({ message: "Locked. Try later.", until: st.until });

    const ok = await bcrypt.compare(password, setting.value);
    if (!ok) {
      setting.loginAttempts = bumpAttempts(setting.loginAttempts);
      await setting.save();
      await logAction(req, "hm_login_failed");
      return res.status(401).json({ message: "Incorrect password" });
    }

    setting.loginAttempts = { count: 0, lockedUntil: null };
    await setting.save();

    const payload = { role: "hm" };
    await logAction(req, "hm_login_ok");
    res.json({
      accessToken: signAccess(payload),
      refreshToken: signRefresh(payload),
    });
  }
);

// POST /api/auth/refresh  { refreshToken }
router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return res.status(400).json({ message: "Missing refresh token" });
    const payload = verifyRefresh(refreshToken);
    const fresh = { role: payload.role };
    if (payload.classId) fresh.classId = payload.classId;
    res.json({ accessToken: signAccess(fresh) });
  } catch {
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

export default router;