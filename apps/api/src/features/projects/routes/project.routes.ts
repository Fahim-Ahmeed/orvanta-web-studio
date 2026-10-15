
import { Router } from "express";

import {
  createProjectController,
  deleteProjectController,
  getProjectByIdController,
  getProjectsController,
  updateProjectController,
  getPublicProjectBySlugController,
getPublicProjectsController,
} from "../controllers/project.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public read routes: only published projects.
router.get("/public", getPublicProjectsController);
router.get("/public/slug/:slug", getPublicProjectBySlugController);
// All project routes require an authenticated admin.
router.use(requireAdmin);

// Read all projects.
router.get("/", getProjectsController);

// Create a project.
router.post(
  "/",
  verifyRequestOrigin,
  createProjectController,
);

// Read one project.
router.get("/:id", getProjectByIdController);

// Update a project.
router.put(
  "/:id",
  verifyRequestOrigin,
  updateProjectController,
);

// Delete a project.
router.delete(
  "/:id",
  verifyRequestOrigin,
  deleteProjectController,
);

export default router;
