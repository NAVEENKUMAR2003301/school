import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "./Icons.jsx";
import Avatar from "./Avatar.jsx";

/**
 * Measure an image file's natural dimensions without uploading.
 */
function getImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read image"));
    };
    img.src = url;
  });
}

/**
 * ImageUpload — reusable Cloudinary uploader with preview & animations.
 *
 * Accepts ANY resolution and ANY aspect ratio.
 * Validates: format, size (max 10 MB), min resolution (100×100).
 * Preview shows exactly how the image will be cropped (object-cover).
 */
export default function ImageUpload({
  currentUrl = "",
  name = "",
  onUpload,
  onRemove,
  shape = "circle",
  size = "lg",
  disabled = false,
  labels = {},
}) {
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [meta, setMeta] = useState(null); // { width, height } of picked file
  const inputRef = useRef(null);

  useEffect(() => {
    if (!uploading) return;
    setProgress(0);
    const id = setInterval(() => {
      setProgress((p) => (p >= 90 ? 90 : p + Math.random() * 15 + 3));
    }, 180);
    return () => clearInterval(id);
  }, [uploading]);

  /**
   * Validate the picked file.
   * Returns an error string, or "" if it's OK.
   */
  const validate = async (file) => {
    if (!file) return labels.errorGeneric || "No file";
    if (!file.type.startsWith("image/"))
      return labels.errorType || "Only images allowed";

    if (file.type === "image/gif")
      return labels.errorGif || "GIF not supported (use JPG, PNG, or WebP)";
    if (file.type === "image/svg+xml")
      return labels.errorSvg || "SVG not supported (use JPG, PNG, or WebP)";

    if (file.size > 10 * 1024 * 1024)
      return labels.errorSize || "Max 10 MB";

    // HEIC / HEIF (iPhone) — browsers can't decode these for preview,
    // but Cloudinary converts them fine on the server.
    if (file.type === "image/heic" || file.type === "image/heif") {
      return ""; // skip preview, let server handle it
    }

    // Everything else: check dimensions
    try {
      const { width, height } = await getImageDimensions(file);
      if (width < 100 || height < 100) {
        return (
          labels.errorSmall ||
          `Too small: ${width}×${height} (min 100×100)`
        );
      }
      setMeta({ width, height });
    } catch {
      return labels.errorGeneric || "Could not read image";
    }
    return "";
  };

  const handleFile = async (file) => {
    const v = await validate(file);
    if (v) {
      setError(v);
      return;
    }

    setError("");
    // HEIC can't render in <img>, skip preview for those
    if (file.type === "image/heic" || file.type === "image/heif") {
      setPreview(null);
    } else {
      setPreview(URL.createObjectURL(file));
    }

    setUploading(true);
    setSuccess(false);
    try {
      await onUpload(file);
      setProgress(100);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setPreview(null);
        setMeta(null);
      }, 1600);
    } catch (e) {
      setError(e.message || labels.errorGeneric || "Upload failed");
      setPreview(null);
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 300);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (disabled || uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleRemove = async () => {
    if (disabled || uploading) return;
    try {
      await onRemove?.();
      setError("");
      setMeta(null);
    } catch (e) {
      setError(e.message || labels.errorGeneric || "Delete failed");
    }
  };

  const shapeClass = shape === "square" ? "rounded-2xl" : "rounded-full";
  const sizeClass =
    size === "xl" ? "h-28 w-28" : size === "md" ? "h-16 w-16" : "h-20 w-20";

  const showUrl = preview || currentUrl;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Drop zone / preview */}
      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled && !uploading) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        animate={dragOver ? { scale: 1.06 } : { scale: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 22 }}
        className={`group relative cursor-pointer ${sizeClass} ${shapeClass} ${
          dragOver
            ? "ring-4 ring-indigo-500/50 ring-offset-2 ring-offset-white dark:ring-offset-slate-900"
            : ""
        }`}
      >
        {/* Main image / initials */}
        {showUrl ? (
          <motion.img
            key={showUrl}
            src={showUrl}
            alt={name}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28 }}
            className={`h-full w-full object-cover shadow-lg ${shapeClass}`}
          />
        ) : (
          <Avatar
            name={name}
            photo=""
            size={size === "xl" ? "xl" : size === "md" ? "lg" : "xl"}
            ring
          />
        )}

        {/* Hover overlay */}
        <AnimatePresence>
          {!uploading && !disabled && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: dragOver ? 1 : 0 }}
              whileHover={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute inset-0 grid place-items-center bg-slate-900/55 text-white backdrop-blur-sm ${shapeClass}`}
            >
              <Icon name={showUrl ? "edit" : "plus"} className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload progress ring */}
        <AnimatePresence>
          {uploading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`absolute inset-0 grid place-items-center bg-slate-900/70 backdrop-blur-sm ${shapeClass}`}
            >
              <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-white/20"
                />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="text-white"
                  strokeDasharray={2 * Math.PI * 15}
                  animate={{
                    strokeDashoffset: 2 * Math.PI * 15 * (1 - progress / 100),
                  }}
                  transition={{ duration: 0.2 }}
                />
              </svg>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success burst */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className={`absolute inset-0 grid place-items-center bg-emerald-500/90 text-white ${shapeClass}`}
            >
              <motion.span
                animate={{ rotate: [0, 0, 360], scale: [1, 1.3, 1] }}
                transition={{ duration: 0.8, times: [0, 0.4, 1] }}
              >
                <Icon name="check" className="h-7 w-7" />
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error badge */}
        {error && (
          <motion.div
            animate={{ x: [-6, 6, -6, 6, 0] }}
            transition={{ duration: 0.35 }}
            className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full bg-rose-500 text-white shadow-lg"
          >
            <Icon name="alert" className="h-3.5 w-3.5" />
          </motion.div>
        )}

        {/* Remove button */}
        <AnimatePresence>
          {showUrl && !uploading && !disabled && (
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              whileTap={{ scale: 0.85 }}
              className="absolute -top-1 -right-1 grid h-7 w-7 place-items-center rounded-full bg-rose-500 text-white shadow-lg transition-colors hover:bg-rose-600"
              title={labels.remove || "Remove"}
            >
              <Icon name="close" className="h-3.5 w-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif,image/avif"
        onChange={onPick}
        className="hidden"
      />

      {/* Caption */}
      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        {uploading
          ? labels.uploading || "Uploading…"
          : success
          ? labels.success || "Uploaded ✓"
          : error
          ? error
          : showUrl
          ? labels.replace || "Tap to replace"
          : labels.drop || "Tap or drop image"}
      </p>

      {/* Meta info — original dimensions */}
      {meta && !uploading && !error && (
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          {meta.width}×{meta.height} → will be cropped to 400×400
        </p>
      )}
    </div>
  );
}