import { Router } from "express";
import Attendance from "../models/Attendance.js";
import Teacher from "../models/Teacher.js";
import Student from "../models/Student.js";
import { auth, logAction } from "../middleware/auth.js";
import { body, param, handleValidation } from "../middleware/validate.js";

const router = Router();

// GET /api/attendance/:date/:classId
router.get(
  "/:date/:classId",
  auth(["teacher", "hm"]),
  param("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  param("classId").isInt({ min: 1, max: 8 }),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    if (req.user.role === "teacher" && req.user.classId !== classId) {
      return res.status(403).json({ message: "Not your class" });
    }
    const students = await Student.find({ classId, isActive: true }).sort({ roll: 1 });
    const doc = await Attendance.findOne({ date: req.params.date, classId });
    // Normalise record keys to string studentId
    const records = {};
    for (const r of doc?.records || []) {
      records[String(r.studentId)] = {
        status: r.status,
        remarks: r.remarks || "",
      };
    }
    res.json({ students, records });
  }
);

// PUT /api/attendance/:date/:classId
router.put(
  "/:date/:classId",
  auth(["teacher", "hm"]),
  param("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  param("classId").isInt({ min: 1, max: 8 }),
  body("records").isObject(),
  handleValidation,
  async (req, res) => {
    try {
      const classId = Number(req.params.classId);
      if (req.user.role === "teacher" && req.user.classId !== classId) {
        return res.status(403).json({ message: "Not your class" });
      }

      const students = await Student.find({ classId, isActive: true }).sort({ roll: 1 });
      const teacher = await Teacher.findOne({ classId });
      const input = req.body.records || {};

      const records = students.map((s) => {
        const r = input[String(s._id)] || {};
        const status =
          r.status === "present" || r.status === "absent" ? r.status : null;
        return {
          studentId: s._id,
          roll: s.roll,
          status,
          remarks: String(r.remarks || "").slice(0, 200),
        };
      });

      // Keep history for students who have since been removed.
      const existing = await Attendance.findOne({ date: req.params.date, classId });
      const activeIds = new Set(students.map((s) => String(s._id)));
      for (const r of existing?.records || []) {
        if (!activeIds.has(String(r.studentId))) records.push(r);
      }

      await Attendance.findOneAndUpdate(
        { date: req.params.date, classId },
        {
          date: req.params.date,
          classId,
          teacherId: teacher?._id,
          records,
        },
        { upsert: true, new: true }
      );
      await logAction(req, "attendance_save", `class:${classId}@${req.params.date}`);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// DELETE /api/attendance/:date/:classId — teacher or HM
router.delete(
  "/:date/:classId",
  auth(["teacher", "hm"]),
  param("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  param("classId").isInt({ min: 1, max: 8 }),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    if (req.user.role === "teacher" && req.user.classId !== classId) {
      return res.status(403).json({ message: "Not your class" });
    }
    await Attendance.findOneAndDelete({ date: req.params.date, classId });
    await logAction(req, "attendance_delete", `class:${classId}@${req.params.date}`);
    res.json({ ok: true });
  }
);

// GET /api/attendance/:date — HM only, all classes
router.get(
  "/:date",
  auth(["hm"]),
  param("date").matches(/^\d{4}-\d{2}-\d{2}$/),
  handleValidation,
  async (req, res) => {
    const teachers = await Teacher.find({ isActive: true }).sort({ classId: 1 });
    const allStudents = await Student.find({ isActive: true }).sort({ roll: 1 });
    const docs = await Attendance.find({ date: req.params.date });
    const docMap = new Map(docs.map((d) => [d.classId, d]));

    const studentMap = new Map();
    for (const s of allStudents) {
      if (!studentMap.has(s.classId)) studentMap.set(s.classId, []);
      studentMap.get(s.classId).push(s);
    }

    const data = teachers.map((t) => {
      const students = studentMap.get(t.classId) || [];
      const doc = docMap.get(t.classId);
      const records = {};
      for (const r of doc?.records || []) {
        records[String(r.studentId)] = {
          status: r.status,
          remarks: r.remarks || "",
        };
      }
      let present = 0, absent = 0, notMarked = 0;
      for (const s of students) {
        const st = records[String(s._id)]?.status;
        if (st === "present") present++;
        else if (st === "absent") absent++;
        else notMarked++;
      }
      return {
        classId: t.classId,
        teacher: { name: t.name, photo: t.photo },
        students,
        records,
        present,
        absent,
        notMarked,
        total: students.length,
      };
    });

    res.json({ data });
  }
);

export default router;