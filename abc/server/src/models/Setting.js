import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
    loginAttempts: {
      count: { type: Number, default: 0 },
      lockedUntil: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Setting", settingSchema);