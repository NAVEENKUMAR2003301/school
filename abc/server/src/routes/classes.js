import { Router } from "express";
import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";
import { auth } from "../middleware/auth.js";
import { classIdParam, handleValidation } from "../middleware/validate.js";

const router = Router();

router.get("/", async (_req, res) => {
  const teachers = await Teacher.find({ isActive: true }).sort({ classId: 1 });
  const counts = await Student.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$classId", count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [c._id, c.count]));
  res.json(
    teachers.map((t) => ({
      classId: t.classId,
      teacherName: t.name,
      teacherPhoto: t.photo?.url || "",  // 👈 NEW
      studentCount: map.get(t.classId) || 0,
      hasPassword: !!t.passwordHash,
    }))
  );
});

router.get(
  "/:classId/students",
  auth(["teacher", "hm"]),
  classIdParam(),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    if (req.user.role === "teacher" && req.user.classId !== classId) {
      return res.status(403).json({ message: "Not your class" });
    }
    const students = await Student.find({ classId, isActive: true }).sort({ roll: 1 });
    res.json({ students });
  }
);

export default router;