import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const SIZES = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[10px]",
  md: "h-10 w-10 text-xs",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
};

const SIZE_PX = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80 };

const GRADIENTS = [
  "from-indigo-500 to-violet-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-600",
  "from-sky-500 to-blue-600",
  "from-fuchsia-500 to-purple-600",
];

function hash(str) {
  let h = 0;
  for (let i = 0; i < (str || "").length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function initials(name) {
  const parts = (name || "?").trim().split(/\s+/);
  const first = parts[0]?.[0] || "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/**
 * Generate a Cloudinary URL at a specific pixel size.
 * Safely returns the original URL for non-Cloudinary URLs.
 */
function cldSize(url, px) {
  if (!url || !url.includes("res.cloudinary.com")) return url;
  return url.replace(/\/w_\d+,h_\d+/, `/w_${px},h_${px}`);
}

/**
 * <Avatar name="Arun Kumar" photo="https://…webp" size="md" />
 *
 * - With photo: renders <img> with responsive srcset — browser picks the
 *   right size for the screen (sharp on retina, small file on mobile)
 * - Without: gradient circle with initials (deterministic per name)
 * - Broken image → auto-fallback to initials
 * - Blur-up reveal effect on load
 */
export default function Avatar({
  name = "",
  photo = "",
  size = "md",
  className = "",
  ring = false,
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const showImg = photo && !errored;

  const idx = hash(name) % GRADIENTS.length;
  const grad = GRADIENTS[idx];
  const sizeClass = SIZES[size] || SIZES.md;
  const px = SIZE_PX[size] || 40;

  // srcset — Cloudinary serves the exact pixels each display needs
  const srcSet = showImg
    ? [
        `${cldSize(photo, 100)} 100w`,
        `${cldSize(photo, 200)} 200w`,
        `${cldSize(photo, 400)} 400w`,
      ].join(", ")
    : undefined;

  return (
    <div
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full ${sizeClass} ${
        ring
          ? "ring-2 ring-white shadow-lg shadow-slate-900/20 dark:ring-slate-800"
          : "shadow-sm"
      } ${className}`}
    >
      {showImg ? (
        <AnimatePresence mode="wait">
          <motion.img
            key={photo}
            src={cldSize(photo, 400)}
            srcSet={srcSet}
            sizes={`${px}px`}
            alt={name}
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            initial={{ opacity: 0, scale: 1.15, filter: "blur(10px)" }}
            animate={
              loaded
                ? { opacity: 1, scale: 1, filter: "blur(0px)" }
                : { opacity: 0, scale: 1.15, filter: "blur(10px)" }
            }
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>
      ) : (
        <span
          className={`grid h-full w-full place-items-center bg-gradient-to-br ${grad} font-extrabold text-white`}
        >
          {initials(name)}
        </span>
      )}
    </div>
  );
}