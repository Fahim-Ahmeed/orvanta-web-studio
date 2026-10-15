import {parsePositiveInteger,} from "../../../shared/pagination/pagination.utils";
import type { ApiSuccessResponse } from "../../../shared/http/api-response";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createProject,
  deleteProject,
  getProjectById,
  getProjects,
  PROJECTS_PAGE_SIZE,
  ProjectServiceError,
  updateProject,
  getPublicProjectBySlug,
getPublicProjects,
} from "../services/project.service";

import {
  validateProjectInput,
} from "../validators/project.validator";

function getProjectId(
  req: Request,
  res: Response,
): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || id.length === 0) {
    res.status(400).json({
      success: false,
      message: "A valid project ID is required.",
    });

    return null;
  }

  return id;
}

function handleControllerError(
  error: unknown,
  next: NextFunction,
  res: Response,
): void {
  if (error instanceof ProjectServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

function getPageNumber(value: unknown): number | null {
  const page = parsePositiveInteger(value, {
    defaultValue: 1,
  });

  if (
    page === null ||
    !Number.isSafeInteger((page - 1) * PROJECTS_PAGE_SIZE)
  ) {
    return null;
  }

  return page;
}

export async function createProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateProjectInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const project = await createProject(validation.data);

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });
  } catch (error) {
    handleControllerError(error, next, res);
  }
}

export async function getProjectsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const page = getPageNumber(req.query.page);

  if (page === null) {
    res.status(400).json({
      success: false,
      message: "Page must be a positive integer.",
    });
    return;
  }

  try {
  const result = await getProjects(page);

  res.status(200).json({
    success: true,
    projects: result.projects,
    pagination: result.pagination,
  } satisfies ApiSuccessResponse<{
    projects: typeof result.projects;
    pagination: typeof result.pagination;
  }>);
} catch (error) {
  next(error);
}
}

export async function getProjectByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getProjectId(req, res);

  if (!id) {
    return;
  }

  try {
    const project = await getProjectById(id);

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    handleControllerError(error, next, res);
  }
}

export async function updateProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateProjectInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  const id = getProjectId(req, res);

  if (!id) {
    return;
  }

  try {
    const project = await updateProject(
      id,
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    handleControllerError(error, next, res);
  }
}

export async function deleteProjectController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getProjectId(req, res);

  if (!id) {
    return;
  }

  try {
    await deleteProject(id);

    res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    handleControllerError(error, next, res);
  }
}

export async function getPublicProjectsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const page = getPageNumber(req.query.page);

  if (page === null) {
    res.status(400).json({
      success: false,
      message: "Page must be a positive integer.",
    });
    return;
  }

  try {
    const result = await getPublicProjects(page);

    res.status(200).json({
      success: true,
      projects: result.projects,
      pagination: result.pagination,
    } satisfies ApiSuccessResponse<{
      projects: typeof result.projects;
      pagination: typeof result.pagination;
    }>);
  } catch (error) {
    next(error);
  }
}

export async function getPublicProjectBySlugController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const slug = req.params.slug;

  if (typeof slug !== "string" || slug.trim().length === 0) {
    res.status(400).json({
      success: false,
      message: "A valid project slug is required.",
    });
    return;
  }

  try {
    const project = await getPublicProjectBySlug(slug);

    res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    handleControllerError(error, next, res);
  }
}
