import mongoose from "mongoose";

const loginAttemptSchema = new mongoose.Schema(
  {
    count: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
  },
  { _id: false }
);

const teacherSchema = new mongoose.Schema(
  {
    classId: { type: Number, required: true, unique: true, min: 1, max: 8 },
    name: {
      en: { type: String, default: "", maxlength: 80 },
      ta: { type: String, default: "", maxlength: 80 },
    },
    photo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    passwordHash: { type: String, required: true },
    loginAttempts: { type: loginAttemptSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Teacher", teacherSchema);