
import type { Request, Response } from "express";

import type { ApiSuccessResponse } from "../../../shared/http/api-response";

import {
  createStatistics,
  deleteStatistics,
  getStatistics,
  getStatisticsById,
  parseStatisticsPage,
  StatisticsServiceError,
  updateStatistics,
} from "../services/statistics.service";

import {
  validateStatisticsInput,
} from "../validators/statistics.validator";

function handleStatisticsError(
  res: Response,
  error: unknown,
): void {
  if (error instanceof StatisticsServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Statistics API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected error occurred.",
  });
}

function getStatisticsId(req: Request): string {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new StatisticsServiceError(
      "Invalid statistics ID.",
      400,
    );
  }

  return id;
}

export async function createStatisticsController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateStatisticsInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message ?? "Invalid statistics data.",
    });
    return;
  }

  try {
    const statistics = await createStatistics(validation.data);

    res.status(201).json({
      success: true,
      message: "Statistics entry created successfully.",
      statistics,
    });
  } catch (error) {
    handleStatisticsError(res, error);
  }
}

export async function getStatisticsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseStatisticsPage(req.query.page);
    const result = await getStatistics(page);

    const response: ApiSuccessResponse<{
      statistics: typeof result.items;
      pagination: typeof result.pagination;
    }> = {
      success: true,
      statistics: result.items,
      pagination: result.pagination,
    };

    res.status(200).json(response);
  } catch (error) {
    handleStatisticsError(res, error);
  }
}

export async function getPublicStatisticsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseStatisticsPage(req.query.page);
    const result = await getStatistics(page, true);

    res.status(200).json({
      success: true,
      statistics: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    handleStatisticsError(res, error);
  }
}

export async function getStatisticsByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const statistics = await getStatisticsById(
      getStatisticsId(req),
    );

    if (!statistics) {
      res.status(404).json({
        success: false,
        message: "Statistics entry not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      statistics,
    });
  } catch (error) {
    handleStatisticsError(res, error);
  }
}

export async function updateStatisticsController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateStatisticsInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message ?? "Invalid statistics data.",
    });
    return;
  }

  try {
    const statistics = await updateStatistics(
      getStatisticsId(req),
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Statistics entry updated successfully.",
      statistics,
    });
  } catch (error) {
    handleStatisticsError(res, error);
  }
}

export async function deleteStatisticsController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await deleteStatistics(getStatisticsId(req));

    res.status(200).json({
      success: true,
      message: "Statistics entry deleted successfully.",
    });
  } catch (error) {
    handleStatisticsError(res, error);
  }
}
