
import type { Request, Response, NextFunction } from "express";

import {
  PageServiceError,
  pageService,
} from "../services/page.service";

function handleError(
  error: unknown,
  res: Response,
  next: NextFunction,
) {
  if (error instanceof PageServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return next(error);
}

export class PageController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const status = req.query.status;

      if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid pagination parameters.",
        });
      }

      if (
        status !== undefined &&
        status !== "draft" &&
        status !== "published"
      ) {
        return res.status(400).json({
          success: false,
          message: "Status must be draft or published.",
        });
      }

      const result = await pageService.list({
        page,
        limit,
        status: status as "draft" | "published" | undefined,
      });

      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pageService.getById(req.params.id as string);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pageService.create(req.body);

      return res.status(201).json({
        success: true,
        message: "Page draft created successfully.",
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async updateDraft(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pageService.updateDraft(
        req.params.id as string,
        req.body,
      );

      return res.status(200).json({
        success: true,
        message: "Page draft updated successfully.",
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async publish(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pageService.publish(req.params.id as string);

      return res.status(200).json({
        success: true,
        message: "Page published successfully.",
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

  async unpublish(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await pageService.unpublish(req.params.id as string);

      return res.status(200).json({
        success: true,
        message: "Page unpublished successfully.",
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }

async listPublishedForSitemap(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const result = await pageService.listPublishedForSitemap();

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return handleError(error, res, next);
  }
}

  async getPublishedBySlug(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const result = await pageService.getPublishedBySlug(
        req.params.slug as string,
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      return handleError(error, res, next);
    }
  }
}

export const pageController = new PageController();
