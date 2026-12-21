import { Router } from "express";
import Student from "../models/Student.js";
import { auth, logAction } from "../middleware/auth.js";
import { body, param, handleValidation } from "../middleware/validate.js";

const router = Router();

// GET /api/students/:classId — teacher of that class OR HM
router.get(
  "/:classId",
  auth(["teacher", "hm"]),
  param("classId").isInt({ min: 1, max: 8 }),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    if (req.user.role === "teacher" && req.user.classId !== classId) {
      return res.status(403).json({ message: "Not your class" });
    }
    const list = await Student.find({ classId, isActive: true }).sort({ roll: 1 });
    res.json({ students: list });
  }
);

// POST /api/students — HM only
router.post(
  "/",
  auth(["hm"]),
  body("classId").isInt({ min: 1, max: 8 }),
  body("roll").isInt({ min: 1, max: 100 }),
  body("name.en").isString().isLength({ min: 1, max: 80 }),
  body("name.ta").optional().isString().isLength({ max: 80 }),
  handleValidation,
  async (req, res) => {
    try {
      const doc = await Student.create({
        classId: Number(req.body.classId),
        roll: Number(req.body.roll),
        name: {
          en: req.body.name.en.trim(),
          ta: (req.body.name.ta || "").trim(),
        },
      });
      await logAction(req, "student_create", `student:${doc._id}`);
      res.status(201).json({ student: doc });
    } catch (e) {
      if (e.code === 11000)
        return res.status(409).json({ message: "Roll number already exists in class" });
      res.status(500).json({ message: "Server error" });
    }
  }
);

// PUT /api/students/:id — HM only
router.put(
  "/:id",
  auth(["hm"]),
  param("id").isMongoId(),
  body("roll").optional().isInt({ min: 1, max: 100 }),
  body("name.en").optional().isString().isLength({ min: 1, max: 80 }),
  body("name.ta").optional().isString().isLength({ max: 80 }),
  handleValidation,
  async (req, res) => {
    const s = await Student.findById(req.params.id);
    if (!s) return res.status(404).json({ message: "Not found" });
    if (req.body.roll != null) s.roll = Number(req.body.roll);
    if (req.body.name?.en != null) s.name.en = req.body.name.en.trim();
    if (req.body.name?.ta != null) s.name.ta = req.body.name.ta.trim();
    if (typeof req.body.isActive === "boolean") s.isActive = req.body.isActive;
    await s.save();
    await logAction(req, "student_update", `student:${s._id}`);
    res.json({ student: s });
  }
);

// DELETE /api/students/:id — soft delete (HM only)
router.delete("/:id", auth(["hm"]), param("id").isMongoId(), handleValidation, async (req, res) => {
  const s = await Student.findById(req.params.id);
  if (!s) return res.status(404).json({ message: "Not found" });
  s.isActive = false;
  await s.save();
  await logAction(req, "student_delete", `student:${s._id}`);
  res.json({ ok: true });
});

export default router;