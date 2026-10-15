
import mongoose from "mongoose";

import {
  parsePositiveInteger,
  createPaginationMeta,
} from "../../../shared/pagination/pagination.utils";

import { Experience } from "../models/experience.model";
import type { ValidatedExperienceInput } from "../validators/experience.validator";

export const EXPERIENCE_PAGE_SIZE = 10;

export class ExperienceServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ExperienceServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new ExperienceServiceError(
      "Invalid experience ID.",
      400,
    );
  }
}

function assertValidPage(page: number): void {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger((page - 1) * EXPERIENCE_PAGE_SIZE)
  ) {
    throw new ExperienceServiceError(
      "Page must be a positive integer.",
      400,
    );
  }
}

export async function createExperience(
  input: ValidatedExperienceInput,
) {
  return Experience.create(input);
}

export async function getExperiences(
  page = 1,
  publishedOnly = false,
) {
  assertValidPage(page);

  const filter = publishedOnly
    ? { status: "published" as const }
    : {};

  const skip = (page - 1) * EXPERIENCE_PAGE_SIZE;

  const [experiences, total] = await Promise.all([
    Experience.find(filter)
      .sort({ displayOrder: 1, startDate: -1, _id: 1 })
      .skip(skip)
      .limit(EXPERIENCE_PAGE_SIZE)
      .lean()
      .exec(),

    Experience.countDocuments(filter).exec(),
  ]);

  return {
    experiences,
    pagination: createPaginationMeta(
      page,
      EXPERIENCE_PAGE_SIZE,
      total,
    ),
  };
}

export async function getExperienceById(id: string) {
  assertValidId(id);

  const experience = await Experience.findById(id)
    .lean()
    .exec();

  if (!experience) {
    throw new ExperienceServiceError(
      "Experience not found.",
      404,
    );
  }

  return experience;
}

export async function getPublishedExperienceById(
  id: string,
) {
  assertValidId(id);

  const experience = await Experience.findOne({
    _id: id,
    status: "published",
  })
    .lean()
    .exec();

  if (!experience) {
    throw new ExperienceServiceError(
      "Experience not found.",
      404,
    );
  }

  return experience;
}

export async function updateExperience(
  id: string,
  input: ValidatedExperienceInput,
) {
  assertValidId(id);

  const experience = await Experience.findByIdAndUpdate(
    id,
    { $set: input },
    {
      new: true,
      runValidators: true,
    },
  )
    .lean()
    .exec();

  if (!experience) {
    throw new ExperienceServiceError(
      "Experience not found.",
      404,
    );
  }

  return experience;
}

export async function deleteExperience(
  id: string,
): Promise<void> {
  assertValidId(id);

  const experience = await Experience.findByIdAndDelete(id)
    .exec();

  if (!experience) {
    throw new ExperienceServiceError(
      "Experience not found.",
      404,
    );
  }
}

export function parseExperiencesPage(
  value: unknown,
): number {
  const page = parsePositiveInteger(value, {
    defaultValue: 1,
  });

  if (
    page === null ||
    !Number.isSafeInteger(
      (page - 1) * EXPERIENCE_PAGE_SIZE,
    )
  ) {
    throw new ExperienceServiceError(
      "Page must be a positive integer.",
      400,
    );
  }

  return page;
}
