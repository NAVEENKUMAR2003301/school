import jwt from "jsonwebtoken";
import AuditLog from "../models/AuditLog.js";

const ACCESS = () => process.env.JWT_ACCESS_SECRET;
const REFRESH = () => process.env.JWT_REFRESH_SECRET;

export function signAccess(payload) {
  return jwt.sign(payload, ACCESS(), { expiresIn: process.env.JWT_ACCESS_TTL || "15m" });
}
export function signRefresh(payload) {
  return jwt.sign({ ...payload, typ: "refresh" }, REFRESH(), {
    expiresIn: process.env.JWT_REFRESH_TTL || "7d",
  });
}

export function verifyAccess(token) {
  return jwt.verify(token, ACCESS());
}
export function verifyRefresh(token) {
  const p = jwt.verify(token, REFRESH());
  if (p.typ !== "refresh") throw new Error("Not a refresh token");
  return p;
}

export function auth(roles = null) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Missing token", code: "AUTH" });

    try {
      const payload = verifyAccess(token);
      if (roles && !roles.includes(payload.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      req.user = payload;
      next();
    } catch {
      return res.status(401).json({ message: "Invalid or expired token", code: "AUTH" });
    }
  };
}

export async function logAction(req, action, entity = "", meta = {}) {
  try {
    const actor = req.user
      ? req.user.role === "hm"
        ? "hm"
        : `teacher:${req.user.classId}`
      : "anonymous";
    await AuditLog.create({
      actor,
      action,
      entity,
      meta,
      ip: req.ip || "",
    });
  } catch (e) {
    /* never block request on audit failure */
  }
}