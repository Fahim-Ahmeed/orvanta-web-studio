
import type {
  Request,
  Response,
} from "express";

import {
  createFAQ,
  deleteFAQ,
  getFAQById,
  getFAQs,
  parseFAQPage,
  updateFAQ,
  FAQServiceError,
} from "../services/faq.service";

import {
  validateFAQInput,
} from "../validators/faq.validator";

function sendServiceError(
  res: Response,
  error: unknown,
): void {
  if (error instanceof FAQServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("FAQ API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

export async function createFAQController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateFAQInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const faq = await createFAQ(validation.data);

    res.status(201).json({
      success: true,
      message: "FAQ created successfully.",
      faq,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getFAQsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseFAQPage(req.query.page);
    const result = await getFAQs(page);

    res.status(200).json({
      success: true,
      message: "FAQs retrieved successfully.",
      faqs: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getPublicFAQsController(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = await getFAQs(1, true);

    res.status(200).json({
      success: true,
      message: "Published FAQs retrieved successfully.",
      faqs: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getFAQByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const faq = await getFAQById(req.params.id as string);

    if (!faq) {
      res.status(404).json({
        success: false,
        message: "FAQ not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "FAQ retrieved successfully.",
      faq,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function updateFAQController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateFAQInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const faq = await updateFAQ(
      req.params.id as string,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "FAQ updated successfully.",
      faq,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function deleteFAQController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await deleteFAQ(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "FAQ deleted successfully.",
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}
