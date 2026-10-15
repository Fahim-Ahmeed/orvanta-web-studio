
import { Router } from "express";

import {
  createServiceController,
  deleteServiceController,
  getPublicServiceByIdController,
  getPublicServiceBySlugController,
  getPublicServicesController,
  getServiceByIdController,
  getServiceBySlugController,
  getServicesController,
  updateServiceController,
} from "../controllers/service.controller";

import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public routes: published services only
router.get("/public", getPublicServicesController);
router.get("/public/slug/:slug", getPublicServiceBySlugController);
router.get("/public/:id", getPublicServiceByIdController);

// Admin routes
router.get("/", requireAdmin, getServicesController);
router.get("/slug/:slug", requireAdmin, getServiceBySlugController);
router.get("/:id", requireAdmin, getServiceByIdController);

router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createServiceController,
);

router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateServiceController,
);

router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteServiceController,
);

export default router;
