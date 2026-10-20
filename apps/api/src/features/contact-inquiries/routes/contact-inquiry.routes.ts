
import { Router } from "express";
import {
  sendWhatsAppMessageController,
} from "../controllers/whatsapp.controller";
import {
  getWhatsAppMessageHistoryController,
} from "../controllers/whatsapp-history.controller";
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


// Admin-only WhatsApp messaging.
router.post(
  "/:id/whatsapp",
  requireAdmin,
  verifyRequestOrigin,
  sendWhatsAppMessageController,
);


// Admin-only WhatsApp message history.
router.get(
  "/:id/whatsapp",
  requireAdmin,
  getWhatsAppMessageHistoryController,
);

export default router;
