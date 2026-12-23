import mongoose from "mongoose";

// School gallery photos ("gallery") and the headmaster profile ("hm").
const mediaSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["gallery", "hm"], required: true },
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
    caption: {
      en: { type: String, default: "", maxlength: 120 },
      ta: { type: String, default: "", maxlength: 120 },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Media", mediaSchema);
