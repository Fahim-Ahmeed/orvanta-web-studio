
import { Router } from "express";

import {
  createAboutController,
  getAdminAboutController,
  getPublicAboutController,
  updateAboutController,
} from "../controllers/about.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public read: published profile only.
router.get("/public", getPublicAboutController);

// Admin routes.
router.get("/", requireAdmin, getAdminAboutController);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createAboutController,
);

router.put(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  updateAboutController,
);

export default router;
