
import type { Request, Response, NextFunction } from "express";

import {
  DesignSettingsServiceError,
  designSettingsService,
} from "../services/design-settings.service";

function handleError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof DesignSettingsServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

export class DesignSettingsController {
  async getAdminSettings(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await designSettingsService.getAdminSettings();

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async updateDraft(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await designSettingsService.updateDraft(req.body);

      return res.status(200).json({
        success: true,
        message: "Design settings draft saved successfully.",
        data,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async publish(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await designSettingsService.publish();

      return res.status(200).json({
        success: true,
        message: "Design settings published successfully.",
        data,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async unpublish(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data = await designSettingsService.unpublish();

      return res.status(200).json({
        success: true,
        message: "Design settings unpublished successfully.",
        data,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async getPublishedSettings(
    _req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const data =
        await designSettingsService.getPublishedSettings();

      return res.status(200).json({
        success: true,
        data,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }
}

export const designSettingsController =
  new DesignSettingsController();
