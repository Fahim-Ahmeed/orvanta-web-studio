
import mongoose from "mongoose";
import { createPaginationMeta } from "../../../shared/pagination/pagination.utils";
import {
  Project,
  type ProjectDocument,
} from "../models/project.model";
import type { ValidatedProjectInput } from "../validators/project.validator";

export const PROJECTS_PAGE_SIZE = 10;

export class ProjectServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ProjectServiceError";
  }
}

function isDuplicateKeyError(
  error: unknown,
): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function handleDatabaseError(error: unknown): never {
  if (isDuplicateKeyError(error)) {
    throw new ProjectServiceError(
      "A project with this slug already exists.",
      409,
    );
  }

  throw error;
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new ProjectServiceError(
      "Invalid project ID.",
      400,
    );
  }
}

export async function createProject(
  input: ValidatedProjectInput,
): Promise<ProjectDocument> {
  try {
    return await Project.create(input);
  } catch (error) {
    handleDatabaseError(error);
  }
}

export async function getProjects(page: number = 1) {
  const skip = (page - 1) * PROJECTS_PAGE_SIZE;

  const [projects, total] = await Promise.all([
    Project.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(PROJECTS_PAGE_SIZE)
      .exec(),

    Project.countDocuments().exec(),
  ]);

  return {
    projects,
    pagination: createPaginationMeta(
  page,
  PROJECTS_PAGE_SIZE,
  total,
),
  };
}

export async function getProjectById(
  id: string,
): Promise<ProjectDocument> {
  assertValidId(id);

  const project = await Project.findById(id).exec();

  if (!project) {
    throw new ProjectServiceError(
      "Project not found.",
      404,
    );
  }

  return project;
}

export async function updateProject(
  id: string,
  input: ValidatedProjectInput,
): Promise<ProjectDocument> {
  assertValidId(id);

  try {
    const project = await Project.findByIdAndUpdate(
      id,
      { $set: input },
      {
        new: true,
        runValidators: true,
      },
    ).exec();

    if (!project) {
      throw new ProjectServiceError(
        "Project not found.",
        404,
      );
    }

    return project;
  } catch (error) {
    if (error instanceof ProjectServiceError) {
      throw error;
    }

    handleDatabaseError(error);
  }
}

export async function deleteProject(
  id: string,
): Promise<void> {
  assertValidId(id);

  const project = await Project.findByIdAndDelete(id).exec();

  if (!project) {
    throw new ProjectServiceError(
      "Project not found.",
      404,
    );
  }
}

export async function getPublicProjects(page: number = 1) {
  const skip = (page - 1) * PROJECTS_PAGE_SIZE;

  const [projects, total] = await Promise.all([
    Project.find({ status: "published" })
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(PROJECTS_PAGE_SIZE)
      .exec(),

    Project.countDocuments({ status: "published" }).exec(),
  ]);

  return {
    projects,
    pagination: createPaginationMeta(
      page,
      PROJECTS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getPublicProjectBySlug(
  slug: string,
): Promise<ProjectDocument> {
  const normalizedSlug = slug.trim().toLowerCase();

  const project = await Project.findOne({
    slug: normalizedSlug,
    status: "published",
  }).exec();

  if (!project) {
    throw new ProjectServiceError(
      "Project not found.",
      404,
    );
  }

  return project;
}
