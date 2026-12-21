import rateLimit from "express-rate-limit";

// Note: in serverless (Vercel), each instance has its own memory — so these
// limits are per-instance, not global. For production-grade protection, use
// a shared store (Upstash Redis, Vercel KV). For a school portal, per-instance
// is usually fine.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Try again in 15 minutes." },
});

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});