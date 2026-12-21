import multer from "multer";
import cloudinary from "../config/cloudinary.js";

/**
 * Accepted image MIME types — nearly all photo formats.
 * Rejected: GIF (animated avatars), SVG (vector / XSS risk).
 */
const ALLOWED = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic", // iPhone
  "image/heif", // iPhone variant
  "image/avif", // modern
];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) {
      return cb(null, true);
    }
    if (file.mimetype === "image/gif") {
      return cb(
        new Error("Animated GIFs are not supported. Use JPG, PNG, or WebP.")
      );
    }
    if (file.mimetype === "image/svg+xml") {
      return cb(new Error("SVG files are not supported. Use JPG, PNG, or WebP."));
    }
    cb(new Error("Only image files are allowed (JPG, PNG, WebP, HEIC, AVIF)."));
  },
});

/**
 * Upload a Buffer to Cloudinary.
 *
 * Accepts ANY resolution and ANY aspect ratio.
 * Output is always 400×400 square WebP:
 *   - gravity: "auto"     → face detection with smart fallback
 *   - quality: "auto:best" → best compression for each image
 *   - format: "webp"      → ~70% smaller than JPEG, universally supported
 *
 * Small source images (< 400×400) are upscaled; the client enforces a
 * 100×100 minimum so the upscale stays acceptable.
 *
 * Portrait / landscape / square / panoramic — all handled the same way.
 */
export async function uploadImage(buffer, folder = "school-portal") {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        format: "webp",
        transformation: [
          {
            width: 400,
            height: 400,
            crop: "fill",
            gravity: "auto", // face detection, falls back to content / center
          },
          {
            quality: "auto:best",
          },
        ],
      },
      (err, result) => {
        if (err) return reject(err);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: result.format,
        });
      }
    );
    stream.end(buffer);
  });
}

/**
 * Delete a previously uploaded image by its public_id.
 */
export async function deleteImage(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (e) {
    console.warn("Cloudinary delete failed:", e.message);
  }
}