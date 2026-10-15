
import { Router } from "express";

import {
  createWorkProcessController,
  deleteWorkProcessController,
  getPublicWorkProcessesController,
  getWorkProcessByIdController,
  getWorkProcessesController,
  updateWorkProcessController,
} from "../controllers/work-process.controller";

import {
  requireAdmin,
} from "../../authentication/middlewares/require-admin.middleware";

import {
  verifyRequestOrigin,
} from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public endpoint: published steps only.
router.get(
  "/public",
  getPublicWorkProcessesController,
);

// Admin endpoints.
router.get(
  "/",
  requireAdmin,
  getWorkProcessesController,
);

router.get(
  "/:id",
  requireAdmin,
  getWorkProcessByIdController,
);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createWorkProcessController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateWorkProcessController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteWorkProcessController,
);

export default router;
