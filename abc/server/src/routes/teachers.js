import { Router } from "express";
import bcrypt from "bcryptjs";
import Teacher from "../models/Teacher.js";
import { auth, logAction } from "../middleware/auth.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { lockStatus, bumpAttempts } from "../utils/lock.js";
import {
  body,
  classIdParam,
  handleValidation,
  strongPassword,
} from "../middleware/validate.js";

const router = Router();

// ── HM: list all teachers with metadata ───────────────────────
// GET /api/teachers  (HM only)
router.get("/", auth(["hm"]), async (_req, res) => {
  const teachers = await Teacher.find().sort({ classId: 1 }).lean();
  res.json({
    teachers: teachers.map((t) => ({
      classId: t.classId,
      name: t.name,
      photo: t.photo,
      isActive: t.isActive,
      lockedUntil: t.loginAttempts?.lockedUntil || null,
      attemptCount: t.loginAttempts?.count || 0,
      updatedAt: t.updatedAt,
    })),
  });
});

// ── Teacher self-service: update name / password ──────────────
// PUT /api/teachers/:classId  (public — currentPassword is the auth)
router.put(
  "/:classId",
  loginLimiter,
  classIdParam(),
  body("name.en").optional().isString().isLength({ max: 80 }),
  body("name.ta").optional().isString().isLength({ max: 80 }),
  strongPassword(),
  handleValidation,
  async (req, res) => {
    try {
      const classId = Number(req.params.classId);
      const { name, currentPassword, newPassword } = req.body || {};

      const teacher = await Teacher.findOne({ classId });
      if (!teacher) return res.status(404).json({ message: "Class not found" });

      const lock = lockStatus(teacher.loginAttempts);
      if (lock.locked) {
        return res.status(429).json({ message: "Account locked. Try later.", until: lock.until });
      }
      const ok = await bcrypt.compare(String(currentPassword || ""), teacher.passwordHash);
      if (!ok) {
        teacher.loginAttempts = bumpAttempts(teacher.loginAttempts);
        await teacher.save();
        await logAction(req, "teacher_update_failed", `class:${classId}`);
        return res.status(401).json({ message: "Current password is incorrect" });
      }
      teacher.loginAttempts = { count: 0, lockedUntil: null };

      if (newPassword) {
        teacher.passwordHash = await bcrypt.hash(newPassword, 12);
        teacher.loginAttempts = { count: 0, lockedUntil: null };
      }
      if (name && (name.en || name.ta)) {
        teacher.name = {
          en: name.en ?? teacher.name.en,
          ta: name.ta ?? teacher.name.ta,
        };
      }
      await teacher.save();
      await logAction(req, "teacher_update", `class:${classId}`);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// ── HM: reset password AND/OR update name (no currentPassword) ─
// POST /api/teachers/:classId/reset
router.post(
  "/:classId/reset",
  auth(["hm"]),
  classIdParam(),
  body("newPassword").optional().isLength({ min: 6, max: 72 }),
  body("name.en").optional().isString().isLength({ max: 80 }),
  body("name.ta").optional().isString().isLength({ max: 80 }),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    const { newPassword, name } = req.body || {};

    const teacher = await Teacher.findOne({ classId });
    if (!teacher) return res.status(404).json({ message: "Class not found" });

    if (newPassword) {
      teacher.passwordHash = await bcrypt.hash(newPassword, 12);
      teacher.loginAttempts = { count: 0, lockedUntil: null };
    }
    if (name && (name.en != null || name.ta != null)) {
      teacher.name = {
        en: name.en ?? teacher.name.en,
        ta: name.ta ?? teacher.name.ta,
      };
    }
    await teacher.save();
    await logAction(req, "teacher_reset", `class:${classId}`);
    res.json({ ok: true });
  }
);

export default router;