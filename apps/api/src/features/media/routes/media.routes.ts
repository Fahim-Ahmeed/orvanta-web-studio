
import { Router } from "express";

import {
  createUploadSignatureController,
  confirmMediaUploadController,
  getMediaController,
  syncCloudinaryMediaController,
} from "../controllers/media.controller";

import {
  requireAdmin,
} from "../../authentication/middlewares/require-admin.middleware";

import {
  verifyRequestOrigin,
} from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Every media endpoint requires an authenticated admin.
router.use(requireAdmin);

// Generate a signed Cloudinary upload authorization.
router.post(
  "/upload-signature",
  verifyRequestOrigin,
  createUploadSignatureController,
);

// Verify the uploaded Cloudinary asset and save metadata.
router.post(
  "/confirm",
  verifyRequestOrigin,
  confirmMediaUploadController,
);
router.post(
  "/sync",
  verifyRequestOrigin,
  syncCloudinaryMediaController,
);
// List media with pagination, search and filters.
router.get("/", getMediaController);

export default router;
