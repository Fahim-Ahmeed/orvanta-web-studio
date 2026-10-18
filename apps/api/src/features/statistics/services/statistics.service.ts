
import mongoose from "mongoose";

import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";

import {
  Statistics,
  type StatisticsDocument,
} from "../models/statistics.model";

import type {
  ValidatedStatisticsInput,
} from "../validators/statistics.validator";

export const STATISTICS_PAGE_SIZE = 10;

export class StatisticsServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "StatisticsServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new StatisticsServiceError(
      "Invalid statistics ID.",
      400,
    );
  }
}

function assertValidPage(page: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new StatisticsServiceError(
      "Invalid page number.",
      400,
    );
  }
}

export async function createStatistics(
  input: ValidatedStatisticsInput,
): Promise<StatisticsDocument> {
  return Statistics.create(input);
}

export async function getStatistics(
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
    Statistics.countDocuments(filter),
    Statistics.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip((currentPage - 1) * STATISTICS_PAGE_SIZE)
      .limit(STATISTICS_PAGE_SIZE)
      .lean(),
  ]);

  return {
    items,
    pagination: createPaginationMeta(
      currentPage,
      STATISTICS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getStatisticsById(
  id: string,
): Promise<StatisticsDocument | null> {
  assertValidId(id);

  return Statistics.findById(id).exec();
}

export async function updateStatistics(
  id: string,
  input: ValidatedStatisticsInput,
): Promise<StatisticsDocument> {
  assertValidId(id);

  const statistics = await Statistics.findById(id).exec();

  if (!statistics) {
    throw new StatisticsServiceError(
      "Statistics entry not found.",
      404,
    );
  }

  statistics.set({
    label: input.label,
    value: input.value,
    prefix: input.prefix ?? "",
    suffix: input.suffix ?? "",
    displayOrder: input.displayOrder,
    status: input.status,
  });

  await statistics.save();

  return statistics;
}

export async function deleteStatistics(
  id: string,
): Promise<void> {
  assertValidId(id);

  const statistics = await Statistics.findById(id).exec();

  if (!statistics) {
    throw new StatisticsServiceError(
      "Statistics entry not found.",
      404,
    );
  }

  await Statistics.findByIdAndDelete(id).exec();
}

export function parseStatisticsPage(
  value: unknown,
): number {
  try {
    const page = parsePositiveInteger(value, {
      defaultValue: 1,
    });

    if (page === null) {
      throw new StatisticsServiceError(
        "Invalid page number.",
        400,
      );
    }

    return page;
  } catch (error) {
    if (error instanceof StatisticsServiceError) {
      throw error;
    }

    throw new StatisticsServiceError(
      "Invalid page number.",
      400,
    );
  }
}
