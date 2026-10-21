
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ApiSuccessResponse } from "../../../shared/http/api-response";

import {
  createSkill,
  deleteSkill,
  getPublishedSkillById,
  getSkillById,
  getSkills,
  parseSkillsPage,
  SkillServiceError,
  updateSkill,
} from "../services/skill.service";

import { validateSkillInput } from "../validators/skill.validator";

function handleSkillError(
  error: unknown,
  next: NextFunction,
  res: Response,
): void {
  if (error instanceof SkillServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

function getSkillId(
  req: Request,
  res: Response,
): string | null {
  const id = req.params.id;

  if (typeof id !== "string" || !id) {
    res.status(400).json({
      success: false,
      message: "A valid skill ID is required.",
    });
    return null;
  }

  return id;
}

export async function createSkillController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateSkillInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const skill = await createSkill(validation.data);

    res.status(201).json({
      success: true,
      message: "Skill created successfully.",
      skill,
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}

export async function getSkillsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = parseSkillsPage(req.query.page);
    const result = await getSkills(page);

    res.status(200).json({
      success: true,
      skills: result.skills,
      pagination: result.pagination,
    } satisfies ApiSuccessResponse<{
      skills: typeof result.skills;
      pagination: typeof result.pagination;
    }>);
  } catch (error) {
    handleSkillError(error, next, res);
  }
}
//check
export async function getPublicSkillsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const page = parseSkillsPage(req.query.page);
    const result = await getSkills(page, true);

    res.status(200).json({
      success: true,
      skills: result.skills,
      pagination: result.pagination,
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}

export async function getSkillByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getSkillId(req, res);
  if (!id) return;

  try {
    const skill = await getSkillById(id);

    res.status(200).json({
      success: true,
      skill,
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}

export async function getPublicSkillByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getSkillId(req, res);
  if (!id) return;

  try {
    const skill = await getPublishedSkillById(id);

    res.status(200).json({
      success: true,
      skill,
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}

export async function updateSkillController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateSkillInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  const id = getSkillId(req, res);
  if (!id) return;

  try {
    const skill = await updateSkill(id, validation.data);

    res.status(200).json({
      success: true,
      message: "Skill updated successfully.",
      skill,
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}

export async function deleteSkillController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const id = getSkillId(req, res);
  if (!id) return;

  try {
    await deleteSkill(id);

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully.",
    });
  } catch (error) {
    handleSkillError(error, next, res);
  }
}
