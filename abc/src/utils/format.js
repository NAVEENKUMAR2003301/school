/**
 * Formatting helpers — bilingual (Tamil + English).
 *
 * Named exports:
 *   classLabel(std, lang)       → "Class 1"      / "வகுப்பு 1"
 *   prettyDate("2026-12-21", lang) → "21 December 2026" / "21 டிசம்பர் 2026"
 *   todayISO()                  → "2026-12-21"   (local date, YYYY-MM-DD)
 */

// ── Class label ────────────────────────────────────────────
export function classLabel(std, lang = "en") {
  const n = Number(std);
  if (!n || Number.isNaN(n)) return String(std ?? "");
  return lang === "ta" ? `வகுப்பு ${n}` : `Class ${n}`;
}

// ── Month names ────────────────────────────────────────────
const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const TA_MONTHS = [
  "ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்",
  "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்",
];

// ── Pretty date ────────────────────────────────────────────
// Accepts "YYYY-MM-DD" (ISO date) and returns a readable string.
export function prettyDate(isoDate, lang = "en") {
  if (!isoDate || typeof isoDate !== "string") return "";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return isoDate;
  const [y, m, d] = parts;
  if (m < 1 || m > 12) return isoDate;
  const months = lang === "ta" ? TA_MONTHS : EN_MONTHS;
  return `${d} ${months[m - 1]} ${y}`;
}

// ── Today's date (local, not UTC) ──────────────────────────
export function todayISO() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}