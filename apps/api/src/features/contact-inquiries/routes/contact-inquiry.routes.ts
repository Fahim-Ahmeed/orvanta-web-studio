
import { Router } from "express";

import {
  contactSubmissionRateLimiter,
  submitContactInquiryController,
  getContactInquiriesController,
  getContactInquiryByIdController,
  updateContactInquiryStatusController,
  replyToContactInquiryController,
} from "../controllers/contact-inquiry.controller";

import {
  requireAdmin,
} from "../../authentication/middlewares/require-admin.middleware";

import {
  verifyRequestOrigin,
} from "../../authentication/middlewares/csrf.middleware";

import { env } from "../../../config/env";

const router = Router();

// Public form: accept only requests from configured customer origins
// when a browser Origin header is present.
router.post(
  "/",
  (req, res, next) => {
    const origin = req.get("origin");

    if (origin && !env.CUSTOMER_ORIGINS.includes(origin)) {
      res.status(403).json({
        success: false,
        message: "Request origin is not allowed.",
      });
      return;
    }

    next();
  },
  contactSubmissionRateLimiter,
  submitContactInquiryController,
);

// Admin-only inquiry management.
router.get(
  "/",
  requireAdmin,
  getContactInquiriesController,
);

router.get(
  "/:id",
  requireAdmin,
  getContactInquiryByIdController,
);
router.post(
  "/:id/reply",
  requireAdmin,
  verifyRequestOrigin,
  replyToContactInquiryController,
);
router.patch(
  "/:id/status",
  requireAdmin,
  verifyRequestOrigin,
  updateContactInquiryStatusController,
);

export default router;
