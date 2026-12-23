import { Router } from "express";
import Media from "../models/Media.js";
import { auth, logAction } from "../middleware/auth.js";
import { upload, uploadImage, deleteImage } from "../middleware/upload.js";
import { body, param, handleValidation } from "../middleware/validate.js";

const router = Router();
const MAX_GALLERY = 60;

const view = (m) => ({ id: String(m._id), url: m.url, caption: m.caption });
const text = (v) => String(v || "").trim().slice(0, 120);

// Public: everything the home page needs
router.get("/", async (_req, res) => {
  const [gallery, hm] = await Promise.all([
    Media.find({ kind: "gallery" }).sort({ createdAt: -1 }),
    Media.findOne({ kind: "hm" }),
  ]);
  res.json({ gallery: gallery.map(view), hm: hm ? view(hm) : null });
});

router.post("/gallery", auth(["hm"]), upload.single("photo"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  if ((await Media.countDocuments({ kind: "gallery" })) >= MAX_GALLERY) {
    return res.status(400).json({ message: `Gallery is full (${MAX_GALLERY} photos). Remove some first.` });
  }
  const result = await uploadImage(req.file.buffer, "school-portal/gallery", "wide");
  const item = await Media.create({
    kind: "gallery",
    ...result,
    caption: { en: text(req.body.en), ta: text(req.body.ta) },
  });
  await logAction(req, "gallery_add", `media:${item._id}`);
  res.status(201).json({ item: view(item) });
});

router.delete("/gallery/:id", auth(["hm"]), param("id").isMongoId(), handleValidation, async (req, res) => {
  const item = await Media.findOne({ _id: req.params.id, kind: "gallery" });
  if (!item) return res.status(404).json({ message: "Photo not found" });
  await item.deleteOne();
  await deleteImage(item.publicId);
  await logAction(req, "gallery_delete", `media:${item._id}`);
  res.json({ ok: true });
});

const getHm = async () => (await Media.findOne({ kind: "hm" })) || new Media({ kind: "hm" });

router.put(
  "/hm",
  auth(["hm"]),
  body("en").optional().isString().isLength({ max: 120 }),
  body("ta").optional().isString().isLength({ max: 120 }),
  handleValidation,
  async (req, res) => {
    const hm = await getHm();
    hm.caption = { en: text(req.body.en), ta: text(req.body.ta) };
    await hm.save();
    await logAction(req, "hm_profile_update");
    res.json({ hm: view(hm) });
  }
);

router.post("/hm/photo", auth(["hm"]), upload.single("photo"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  const hm = await getHm();
  const oldId = hm.publicId;
  Object.assign(hm, await uploadImage(req.file.buffer, "school-portal/hm"));
  await hm.save();
  await deleteImage(oldId);
  await logAction(req, "hm_photo_upload");
  res.json({ hm: view(hm) });
});

router.delete("/hm/photo", auth(["hm"]), async (req, res) => {
  const hm = await getHm();
  const oldId = hm.publicId;
  hm.url = "";
  hm.publicId = "";
  await hm.save();
  await deleteImage(oldId);
  await logAction(req, "hm_photo_delete");
  res.json({ hm: view(hm) });
});

export default router;
