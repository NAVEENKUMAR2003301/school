import multer from "multer";
import cloudinary from "../config/cloudinary.js";

const ALLOWED = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/avif",
];

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // 4 MB — Vercel Hobby body limit is 4.5 MB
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
            gravity: "auto",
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

export async function deleteImage(publicId) {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (e) {
    console.warn("Cloudinary delete failed:", e.message);
  }
}