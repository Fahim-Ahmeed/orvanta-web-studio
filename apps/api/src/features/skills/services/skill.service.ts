
import mongoose from "mongoose";

import {
  parsePositiveInteger,
  createPaginationMeta,
} from "../../../shared/pagination/pagination.utils";

import { Skill } from "../models/skill.model";
import type { ValidatedSkillInput } from "../validators/skill.validator";

export const SKILLS_PAGE_SIZE = 10;

export class SkillServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "SkillServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new SkillServiceError("Invalid skill ID.", 400);
  }
}

function assertValidPage(page: number): void {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger((page - 1) * SKILLS_PAGE_SIZE)
  ) {
    throw new SkillServiceError(
      "Page must be a positive integer.",
      400,
    );
  }
}

export async function createSkill(
  input: ValidatedSkillInput,
) {
  return Skill.create(input);
}

export async function getSkills(
  page = 1,
  publishedOnly = false,
) {
  assertValidPage(page);

  const filter = publishedOnly
    ? { status: "published" as const }
    : {};

  const skip = (page - 1) * SKILLS_PAGE_SIZE;

  const [skills, total] = await Promise.all([
    Skill.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(SKILLS_PAGE_SIZE)
      .lean()
      .exec(),

    Skill.countDocuments(filter).exec(),
  ]);

  return {
    skills,
    pagination: createPaginationMeta(
      page,
      SKILLS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getSkillById(id: string) {
  assertValidId(id);

  const skill = await Skill.findById(id).lean().exec();

  if (!skill) {
    throw new SkillServiceError("Skill not found.", 404);
  }

  return skill;
}

export async function getPublishedSkillById(id: string) {
  assertValidId(id);

  const skill = await Skill.findOne({
    _id: id,
    status: "published",
  })
    .lean()
    .exec();

  if (!skill) {
    throw new SkillServiceError("Skill not found.", 404);
  }

  return skill;
}

export async function updateSkill(
  id: string,
  input: ValidatedSkillInput,
) {
  assertValidId(id);

  const skill = await Skill.findByIdAndUpdate(
    id,
    { $set: input },
    {
      new: true,
      runValidators: true,
    },
  )
    .lean()
    .exec();

  if (!skill) {
    throw new SkillServiceError("Skill not found.", 404);
  }

  return skill;
}

export async function deleteSkill(id: string): Promise<void> {
  assertValidId(id);

  const skill = await Skill.findByIdAndDelete(id).exec();

  if (!skill) {
    throw new SkillServiceError("Skill not found.", 404);
  }
}

export function parseSkillsPage(value: unknown): number {
  const page = parsePositiveInteger(value, {
    defaultValue: 1,
  });

  if (
    page === null ||
    !Number.isSafeInteger((page - 1) * SKILLS_PAGE_SIZE)
  ) {
    throw new SkillServiceError(
      "Page must be a positive integer.",
      400,
    );
  }

  return page;
}
