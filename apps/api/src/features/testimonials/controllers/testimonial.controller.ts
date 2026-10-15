import type { Request, Response } from "express";

import {
  createTestimonial,
  deleteTestimonial,
  getPublishedTestimonialById,
  getTestimonialById,
  getTestimonials,
  parseTestimonialsPage,
  TestimonialServiceError,
  updateTestimonial,
} from "../services/testimonial.service";
import { validateTestimonialInput } from "../validators/testimonial.validator";

function handleControllerError(error: unknown, res: Response): Response {
  if (error instanceof TestimonialServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof Error && error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

export async function getTestimonialsController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const page = parseTestimonialsPage(req.query.page);
    const result = await getTestimonials(page);

    return res.status(200).json({
      success: true,
      message: "Testimonials retrieved successfully.",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getPublicTestimonialsController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const page = parseTestimonialsPage(req.query.page);
    const result = await getTestimonials(page, true);

    return res.status(200).json({
      success: true,
      message: "Published testimonials retrieved successfully.",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getTestimonialByIdController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const testimonial = await getTestimonialById(req.params.id as string);

    return res.status(200).json({
      success: true,
      message: "Testimonial retrieved successfully.",
      data: testimonial,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getPublicTestimonialByIdController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const testimonial = await getPublishedTestimonialById(
      req.params.id as string,
    );

    return res.status(200).json({
      success: true,
      message: "Published testimonial retrieved successfully.",
      data: testimonial,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function createTestimonialController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const validation = validateTestimonialInput(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const testimonial = await createTestimonial(validation.data);

    return res.status(201).json({
      success: true,
      message: "Testimonial created successfully.",
      data: testimonial,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function updateTestimonialController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const validation = validateTestimonialInput(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const testimonial = await updateTestimonial(
      req.params.id as string,
      validation.data,
    );

    return res.status(200).json({
      success: true,
      message: "Testimonial updated successfully.",
      data: testimonial,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function deleteTestimonialController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    await deleteTestimonial(req.params.id as string);

    return res.status(200).json({
      success: true,
      message: "Testimonial deleted successfully.",
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}
