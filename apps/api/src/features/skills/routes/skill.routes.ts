
import { Router } from "express";

import {
  createSkillController,
  deleteSkillController,
  getPublicSkillByIdController,
  getPublicSkillsController,
  getSkillByIdController,
  getSkillsController,
  updateSkillController,
} from "../controllers/skill.controller";

import {
  requireAdmin,
} from "../../authentication/middlewares/require-admin.middleware";

import {
  verifyRequestOrigin,
} from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public read routes: published skills only.
router.get("/public", getPublicSkillsController);
router.get("/public/:id", getPublicSkillByIdController);

// Admin routes.
router.get("/", requireAdmin, getSkillsController);
router.get("/:id", requireAdmin, getSkillByIdController);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createSkillController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateSkillController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteSkillController,
);

export default router;
