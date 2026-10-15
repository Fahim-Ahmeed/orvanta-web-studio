
import mongoose from "mongoose";

import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";

import {
  FAQ,
  type FAQDocument,
} from "../models/faq.model";

import type {
  ValidatedFAQInput,
} from "../validators/faq.validator";

export const FAQ_PAGE_SIZE = 10;

export class FAQServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "FAQServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new FAQServiceError("Invalid FAQ ID.", 400);
  }
}

function assertValidPage(page: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new FAQServiceError("Invalid page number.", 400);
  }
}

export async function createFAQ(
  input: ValidatedFAQInput,
): Promise<FAQDocument> {
  return FAQ.create(input);
}

export async function getFAQs(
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
    FAQ.countDocuments(filter),
    FAQ.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip((currentPage - 1) * FAQ_PAGE_SIZE)
      .limit(FAQ_PAGE_SIZE)
      .lean(),
  ]);

  return {
    items,
    pagination: createPaginationMeta(
      currentPage,
      FAQ_PAGE_SIZE,
      total,
    ),
  };
}

export async function getFAQById(
  id: string,
): Promise<FAQDocument | null> {
  assertValidId(id);

  return FAQ.findById(id).exec();
}

export async function updateFAQ(
  id: string,
  input: ValidatedFAQInput,
): Promise<FAQDocument> {
  assertValidId(id);

  const faq = await FAQ.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  }).exec();

  if (!faq) {
    throw new FAQServiceError("FAQ not found.", 404);
  }

  return faq;
}

export async function deleteFAQ(
  id: string,
): Promise<void> {
  assertValidId(id);

  const faq = await FAQ.findById(id).exec();

  if (!faq) {
    throw new FAQServiceError("FAQ not found.", 404);
  }

  await FAQ.findByIdAndDelete(id).exec();
}

export function parseFAQPage(value: unknown): number {
  try {
    const page = parsePositiveInteger(value, {
      defaultValue: 1,
    });

    if (page === null) {
      throw new FAQServiceError("Invalid page number.", 400);
    }

    return page;
  } catch (error) {
    if (error instanceof FAQServiceError) {
      throw error;
    }

    throw new FAQServiceError("Invalid page number.", 400);
  }
}
