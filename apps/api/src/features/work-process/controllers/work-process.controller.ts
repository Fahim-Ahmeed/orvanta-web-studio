
import type {
  Request,
  Response,
} from "express";

import {
  createWorkProcess,
  deleteWorkProcess,
  getWorkProcessById,
  getWorkProcesses,
  parseWorkProcessPage,
  updateWorkProcess,
  WorkProcessServiceError,
} from "../services/work-process.service";

import {
  validateWorkProcessInput,
} from "../validators/work-process.validator";

function sendServiceError(
  res: Response,
  error: unknown,
): void {
  if (error instanceof WorkProcessServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Work Process API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

export async function createWorkProcessController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateWorkProcessInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const workProcess = await createWorkProcess(
      validation.data,
    );

    res.status(201).json({
      success: true,
      message: "Work process step created successfully.",
      workProcess,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getWorkProcessesController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseWorkProcessPage(req.query.page);
    const result = await getWorkProcesses(page);

    res.status(200).json({
      success: true,
      message: "Work process steps retrieved successfully.",
      workProcesses: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getPublicWorkProcessesController(
  _req: Request,
  res: Response,
): Promise<void> {
  try {
    const result = await getWorkProcesses(1, true);

    res.status(200).json({
      success: true,
      message: "Published work process steps retrieved successfully.",
      workProcesses: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function getWorkProcessByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const workProcess = await getWorkProcessById(
      req.params.id as string,
    );

    if (!workProcess) {
      res.status(404).json({
        success: false,
        message: "Work process step not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Work process step retrieved successfully.",
      workProcess,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function updateWorkProcessController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateWorkProcessInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const workProcess = await updateWorkProcess(
      req.params.id as string,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Work process step updated successfully.",
      workProcess,
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}

export async function deleteWorkProcessController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await deleteWorkProcess(req.params.id as string);

    res.status(200).json({
      success: true,
      message: "Work process step deleted successfully.",
    });
  } catch (error) {
    sendServiceError(res, error);
  }
}
