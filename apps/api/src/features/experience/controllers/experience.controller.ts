
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ApiSuccessResponse } from "../../../shared/http/api-response";

import {
  createExperience,
  deleteExperience,
  getExperienceById,
  getExperiences,
  getPublishedExperienceById,
  parseExperiencesPage,
  ExperienceServiceError,
  updateExperience,
} from "../services/experience.service";

import {
  validateExperienceInput,
} from "../validators/experience.validator";

function handleExperienceError(
  error: unknown,
  next: NextFunction,
  res: Response,
): void {
  if (error instanceof ExperienceServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

function getExperienceId(
  req: Request,
  res: Response,
): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || !id) {
    res.status(400).json({
      success: false,
      message: "A valid experience ID is required.",
    });
    return null;
  }

  return id;
}

export async function createExperienceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateExperienceInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const experience = await createExperience(validation.data);

    res.status(201).json({
      success: true,
      message: "Experience created successfully.",
      experience,
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function getExperiencesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = parseExperiencesPage(req.query.page);
    const result = await getExperiences(page);

    res.status(200).json({
      success: true,
      experiences: result.experiences,
      pagination: result.pagination,
    } satisfies ApiSuccessResponse<{
      experiences: typeof result.experiences;
      pagination: typeof result.pagination;
    }>);
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function getPublicExperiencesController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = parseExperiencesPage(req.query.page);
    const result = await getExperiences(page, true);

    res.status(200).json({
      success: true,
      experiences: result.experiences,
      pagination: result.pagination,
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function getExperienceByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getExperienceId(req, res);
  if (!id) return;

  try {
    const experience = await getExperienceById(id);

    res.status(200).json({
      success: true,
      experience,
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function getPublicExperienceByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getExperienceId(req, res);
  if (!id) return;

  try {
    const experience = await getPublishedExperienceById(id);

    res.status(200).json({
      success: true,
      experience,
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function updateExperienceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateExperienceInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  const id = getExperienceId(req, res);
  if (!id) return;

  try {
    const experience = await updateExperience(
      id,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Experience updated successfully.",
      experience,
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}

export async function deleteExperienceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getExperienceId(req, res);
  if (!id) return;

  try {
    await deleteExperience(id);

    res.status(200).json({
      success: true,
      message: "Experience deleted successfully.",
    });
  } catch (error) {
    handleExperienceError(error, next, res);
  }
}
