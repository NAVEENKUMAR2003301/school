import mongoose from "mongoose";

const auditSchema = new mongoose.Schema(
  {
    actor: { type: String, default: "anonymous" }, // "hm" | "teacher:3" | "anonymous"
    action: { type: String, required: true },
    entity: { type: String, default: "" },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: "" },
  },
  { timestamps: true }
);

auditSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 }); // 90d TTL

export default mongoose.model("AuditLog", auditSchema);