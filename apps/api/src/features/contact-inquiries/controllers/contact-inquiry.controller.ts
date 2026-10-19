
import type {
  Request,
  Response,
} from "express";
import rateLimit from "express-rate-limit";
import {
  createContactInquiry,
  getContactInquiries,
  getContactInquiryById,
  updateContactInquiryStatus,
  ContactInquiryServiceError,
  replyToContactInquiry,
} from "../services/contact-inquiry.service";

import {
  validateContactInquiryInput,
  validateContactInquiryStatus,
  validateContactInquiryReply,
} from "../validators/contact-inquiry.validator";

export const contactSubmissionRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many contact submissions. Please try again later.",
  },
});

function sendError(res: Response, error: unknown): void {
  if (error instanceof ContactInquiryServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Contact inquiry API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

export async function submitContactInquiryController(
  req: Request,
  res: Response,
): Promise<void> {
  // Honeypot: bots may fill this hidden field.
  // Return a generic success without storing the submission.
  if (
    typeof req.body?.website === "string" &&
    req.body.website.trim().length > 0
  ) {
    res.status(201).json({
      success: true,
      message: "Your message has been received.",
    });
    return;
  }

  const validation = validateContactInquiryInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    await createContactInquiry(validation.data);

    res.status(201).json({
      success: true,
      message: "Your message has been received.",
    });
  } catch (error) {
    sendError(res, error);
  }
}

export async function getContactInquiriesController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = await getContactInquiries(
      req.query.page,
      req.query.status,
    );

    res.status(200).json({
      success: true,
      message: "Contact inquiries retrieved successfully.",
      inquiries: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    sendError(res, error);
  }
}

export async function getContactInquiryByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const inquiry = await getContactInquiryById(
      req.params.id as string,
    );

    res.status(200).json({
      success: true,
      message: "Contact inquiry retrieved successfully.",
      inquiry,
    });
  } catch (error) {
    sendError(res, error);
  }
}

export async function updateContactInquiryStatusController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateContactInquiryStatus(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const inquiry = await updateContactInquiryStatus(
      req.params.id as string,
      validation.data.status,
    );

    res.status(200).json({
      success: true,
      message: "Contact inquiry status updated successfully.",
      inquiry,
    });
  } catch (error) {
    sendError(res, error);
  }
}
export async function replyToContactInquiryController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateContactInquiryReply(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const inquiry = await replyToContactInquiry(
      req.params.id as string,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Reply email sent successfully.",
      inquiry,
    });
  } catch (error) {
    sendError(res, error);
  }
}