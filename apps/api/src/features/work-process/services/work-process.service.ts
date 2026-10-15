
import mongoose from "mongoose";

import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";

import {
  WorkProcess,
  type WorkProcessDocument,
} from "../models/work-process.model";

import type {
  ValidatedWorkProcessInput,
} from "../validators/work-process.validator";

export const WORK_PROCESS_PAGE_SIZE = 10;

export class WorkProcessServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "WorkProcessServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new WorkProcessServiceError(
      "Invalid work process ID.",
      400,
    );
  }
}

function assertValidPage(page: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new WorkProcessServiceError(
      "Invalid page number.",
      400,
    );
  }
}

export async function createWorkProcess(
  input: ValidatedWorkProcessInput,
): Promise<WorkProcessDocument> {
  return WorkProcess.create(input);
}

export async function getWorkProcesses(
  page = 1,
  publishedOnly = false,
) {
  assertValidPage(page);

  const parsedPage = parsePositiveInteger(page, {
    defaultValue: 1,
  });

  const currentPage = parsedPage ?? 1;
  const filter = publishedOnly
    ? { status: "published" }
    : {};

  const [total, items] = await Promise.all([
    WorkProcess.countDocuments(filter),
    WorkProcess.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip((currentPage - 1) * WORK_PROCESS_PAGE_SIZE)
      .limit(WORK_PROCESS_PAGE_SIZE)
      .lean(),
  ]);

  return {
    items,
    pagination: createPaginationMeta(
      currentPage,
      WORK_PROCESS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getWorkProcessById(
  id: string,
): Promise<WorkProcessDocument | null> {
  assertValidId(id);

  return WorkProcess.findById(id).exec();
}

export async function updateWorkProcess(
  id: string,
  input: ValidatedWorkProcessInput,
): Promise<WorkProcessDocument> {
  assertValidId(id);

  const workProcess = await WorkProcess.findByIdAndUpdate(
    id,
    input,
    {
      new: true,
      runValidators: true,
    },
  ).exec();

  if (!workProcess) {
    throw new WorkProcessServiceError(
      "Work process step not found.",
      404,
    );
  }

  return workProcess;
}

export async function deleteWorkProcess(
  id: string,
): Promise<void> {
  assertValidId(id);

  const workProcess = await WorkProcess.findById(id).exec();

  if (!workProcess) {
    throw new WorkProcessServiceError(
      "Work process step not found.",
      404,
    );
  }

  await WorkProcess.findByIdAndDelete(id).exec();
}

export function parseWorkProcessPage(
  value: unknown,
): number {
  try {
    const page = parsePositiveInteger(value, {
      defaultValue: 1,
    });

    if (page === null) {
      throw new WorkProcessServiceError(
        "Invalid page number.",
        400,
      );
    }

    return page;
  } catch (error) {
    if (error instanceof WorkProcessServiceError) {
      throw error;
    }

    throw new WorkProcessServiceError(
      "Invalid page number.",
      400,
    );
  }
}
