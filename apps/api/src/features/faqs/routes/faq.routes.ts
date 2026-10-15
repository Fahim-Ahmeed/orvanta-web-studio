
import { Router } from "express";

import {
  createFAQController,
  deleteFAQController,
  getFAQByIdController,
  getFAQsController,
  getPublicFAQsController,
  updateFAQController,
} from "../controllers/faq.controller";

import {
  requireAdmin,
} from "../../authentication/middlewares/require-admin.middleware";

import {
  verifyRequestOrigin,
} from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public endpoint: published FAQs only.
router.get("/public", getPublicFAQsController);

// Protected Admin endpoints.
router.get("/", requireAdmin, getFAQsController);

router.get(
  "/:id",
  requireAdmin,
  getFAQByIdController,
);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createFAQController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateFAQController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteFAQController,
);

export default router;
