import { Router } from "express";
import bcrypt from "bcryptjs";
import Setting from "../models/Setting.js";
import { auth, logAction } from "../middleware/auth.js";
import { body, handleValidation } from "../middleware/validate.js";

const router = Router();

// PUT /api/settings/hm-password — HM changes own password
router.put(
  "/hm-password",
  auth(["hm"]),
  body("currentPassword").isString().isLength({ min: 1 }),
  body("newPassword").isLength({ min: 6, max: 72 }),
  handleValidation,
  async (req, res) => {
    const setting = await Setting.findOne({ key: "hm_password" });
    if (!setting) return res.status(500).json({ message: "Server not seeded" });
    const ok = await bcrypt.compare(req.body.currentPassword, setting.value);
    if (!ok) return res.status(401).json({ message: "Current password is incorrect" });
    setting.value = await bcrypt.hash(req.body.newPassword, 12);
    setting.loginAttempts = { count: 0, lockedUntil: null };
    await setting.save();
    await logAction(req, "hm_password_change");
    res.json({ ok: true });
  }
);

// GET /api/settings/audit — HM only, last 100 audit entries
router.get("/audit", auth(["hm"]), async (_req, res) => {
  const logs = await (await import("../models/AuditLog.js")).default
    .find()
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ logs });
});

export default router;