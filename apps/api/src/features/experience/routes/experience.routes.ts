
import { Router } from "express";

import {
  createExperienceController,
  deleteExperienceController,
  getExperienceByIdController,
  getExperiencesController,
  getPublicExperienceByIdController,
  getPublicExperiencesController,
  updateExperienceController,
} from "../controllers/experience.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public routes: published experiences only
router.get("/public", getPublicExperiencesController);
router.get("/public/:id", getPublicExperienceByIdController);

// Admin routes
router.get("/", requireAdmin, getExperiencesController);
router.get("/:id", requireAdmin, getExperienceByIdController);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createExperienceController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateExperienceController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteExperienceController,
);

export default router;
