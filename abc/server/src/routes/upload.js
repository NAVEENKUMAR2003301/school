import { Router } from "express";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import { auth, logAction } from "../middleware/auth.js";
import { upload, uploadImage, deleteImage } from "../middleware/upload.js";
import { param, handleValidation } from "../middleware/validate.js";

const router = Router();

// ── STUDENT PHOTO ─────────────────────────────────────────────
// POST /api/upload/student/:id — HM only
router.post(
  "/student/:id",
  auth(["hm"]),
  param("id").isMongoId(),
  handleValidation,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      const student = await Student.findById(req.params.id);
      if (!student) return res.status(404).json({ message: "Student not found" });

      const oldId = student.photo?.publicId;

      const result = await uploadImage(req.file.buffer, "school-portal/students");
      student.photo = { url: result.url, publicId: result.publicId };
      await student.save();
      await deleteImage(oldId); // only after the new photo is safely stored

      await logAction(req, "student_photo_upload", `student:${student._id}`);
      res.json({ student });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Upload failed" });
    }
  }
);

// DELETE /api/upload/student/:id — HM only
router.delete(
  "/student/:id",
  auth(["hm"]),
  param("id").isMongoId(),
  handleValidation,
  async (req, res) => {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    if (student.photo?.publicId) {
      await deleteImage(student.photo.publicId);
    }
    student.photo = { url: "", publicId: "" };
    await student.save();

    await logAction(req, "student_photo_delete", `student:${student._id}`);
    res.json({ ok: true });
  }
);

// ── TEACHER PHOTO ─────────────────────────────────────────────
// POST /api/upload/teacher/:classId — HM only
router.post(
  "/teacher/:classId",
  auth(["hm"]),
  param("classId").isInt({ min: 1, max: 8 }),
  handleValidation,
  upload.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });

      const classId = Number(req.params.classId);
      const teacher = await Teacher.findOne({ classId });
      if (!teacher) return res.status(404).json({ message: "Teacher not found" });

      const oldId = teacher.photo?.publicId;
      const result = await uploadImage(req.file.buffer, "school-portal/teachers");
      teacher.photo = { url: result.url, publicId: result.publicId };
      await teacher.save();
      await deleteImage(oldId); // only after the new photo is safely stored

      await logAction(req, "teacher_photo_upload", `class:${classId}`);
      res.json({
        teacher: {
          classId: teacher.classId,
          name: teacher.name,
          photo: teacher.photo,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Upload failed" });
    }
  }
);

// DELETE /api/upload/teacher/:classId — HM only
router.delete(
  "/teacher/:classId",
  auth(["hm"]),
  param("classId").isInt({ min: 1, max: 8 }),
  handleValidation,
  async (req, res) => {
    const classId = Number(req.params.classId);
    const teacher = await Teacher.findOne({ classId });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });

    if (teacher.photo?.publicId) {
      await deleteImage(teacher.photo.publicId);
    }
    teacher.photo = { url: "", publicId: "" };
    await teacher.save();

    await logAction(req, "teacher_photo_delete", `class:${classId}`);
    res.json({ ok: true });
  }
);

export default router;