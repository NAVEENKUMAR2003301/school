import mongoose from "mongoose";

const recordSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, required: true },
    roll: { type: Number, required: true },
    status: { type: String, enum: ["present", "absent", null], default: null },
    remarks: { type: String, default: "", maxlength: 200 },
  },
  { _id: false }
);

const attendanceSchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    classId: { type: Number, required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
    records: [recordSchema],
  },
  { timestamps: true }
);

attendanceSchema.index({ date: 1, classId: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);