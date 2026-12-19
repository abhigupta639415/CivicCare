import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { imageUpload } from "../middleware/upload.js";
import { uploadImageFiles } from "../services/storage.js";

const router = Router();

router.post("/images", requireAuth, imageUpload.array("images", 3), async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({ error: "No image files provided" });
    }
    const urls = await uploadImageFiles(files, "civiccare/issues");
    // Prefix local dev uploads with full origin if served locally
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    const fullUrls = urls.map((u) => (u.startsWith("/uploads/") ? `${baseUrl}${u}` : u));
    res.status(201).json({ urls: fullUrls });
  } catch (err) {
    next(err);
  }
});

export default router;
