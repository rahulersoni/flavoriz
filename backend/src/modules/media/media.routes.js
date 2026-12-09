import { Router } from "express";

import { uploadMediaController, getMediaController, deleteMediaController } from "./media.controller.js";

import { uploadCategoryThumbnail } from "../../middleware/upload.middleware.js";

// Replace these imports with your existing authentication
// and permission middleware.
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.post("/upload", authenticate, uploadCategoryThumbnail, uploadMediaController);

router.get("/:id", authenticate, getMediaController);

router.delete("/:id", authenticate, deleteMediaController);

export default router; 
