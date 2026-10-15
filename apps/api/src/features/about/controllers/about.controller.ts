
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  AboutServiceError,
  createAbout,
  getAdminAbout,
  getPublicAbout,
  updateAbout,
} from "../services/about.service";

import {
  validateCreateAboutInput,
  validateUpdateAboutInput,
} from "../validators/about.validator";

function handleAboutError(
  error: unknown,
  next: NextFunction,
  res: Response,
): void {
  if (error instanceof AboutServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

export async function getPublicAboutController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const about = await getPublicAbout();

    res.status(200).json({
      success: true,
      about,
    });
  } catch (error) {
    handleAboutError(error, next, res);
  }
}

export async function getAdminAboutController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const about = await getAdminAbout();

    res.status(200).json({
      success: true,
      about,
    });
  } catch (error) {
    next(error);
  }
}

export async function createAboutController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateCreateAboutInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const about = await createAbout(validation.data);

    res.status(201).json({
      success: true,
      message: "Company profile created successfully.",
      about,
    });
  } catch (error) {
    handleAboutError(error, next, res);
  }
}

export async function updateAboutController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateUpdateAboutInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const about = await updateAbout(validation.data);

    res.status(200).json({
      success: true,
      message: "Company profile updated successfully.",
      about,
    });
  } catch (error) {
    handleAboutError(error, next, res);
  }
}
