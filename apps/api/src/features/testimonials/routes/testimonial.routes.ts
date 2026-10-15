import { Router } from "express";

import {
  createTestimonialController,
  deleteTestimonialController,
  getPublicTestimonialByIdController,
  getPublicTestimonialsController,
  getTestimonialByIdController,
  getTestimonialsController,
  updateTestimonialController,
} from "../controllers/testimonial.controller";
import { requireAdmin } from "../../authentication/middlewares/require-admin.middleware";
import { verifyRequestOrigin } from "../../authentication/middlewares/csrf.middleware";

const router = Router();

// Public routes: published testimonials only
router.get("/public", getPublicTestimonialsController);
router.get("/public/:id", getPublicTestimonialByIdController);

// Admin routes
router.get("/", requireAdmin, getTestimonialsController);
router.get("/:id", requireAdmin, getTestimonialByIdController);
router.post(
  "/",
  requireAdmin,
  verifyRequestOrigin,
  createTestimonialController,
);
router.put(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  updateTestimonialController,
);
router.delete(
  "/:id",
  requireAdmin,
  verifyRequestOrigin,
  deleteTestimonialController,
);

export default router;
