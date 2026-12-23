import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    classId: { type: Number, required: true, min: 1, max: 8 },
    roll: { type: Number, required: true, min: 1 },
    name: {
      en: { type: String, required: true, maxlength: 80 },
      ta: { type: String, default: "", maxlength: 80 },
    },
    photo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Unique only among active students, so a removed student's roll can be reused.
studentSchema.index(
  { classId: 1, roll: 1 },
  { unique: true, partialFilterExpression: { isActive: true } }
);

export default mongoose.model("Student", studentSchema);