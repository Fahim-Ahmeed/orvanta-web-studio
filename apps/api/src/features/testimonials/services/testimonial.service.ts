import mongoose from "mongoose";

import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";
import { Media } from "../../media/models/media.model";
import { Testimonial } from "../models/testimonial.model";
import type { ValidatedTestimonialInput } from "../validators/testimonial.validator";

export const TESTIMONIALS_PAGE_SIZE = 10;

export class TestimonialServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "TestimonialServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new TestimonialServiceError("Invalid testimonial ID.", 400);
  }
}

function assertValidPage(page: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new TestimonialServiceError("Invalid page number.", 400);
  }
}

async function validateMediaReference(
  mediaAssetId: string | null,
): Promise<void> {
  if (mediaAssetId === null) return;

  const media = await Media.findById(mediaAssetId).lean();

  if (!media) {
    throw new TestimonialServiceError(
      "Referenced media was not found.",
      400,
    );
  }

  if (
    media.resourceType !== "image" ||
    !/^orvanta(?:\/|$)/.test(media.folder)
  ) {
    throw new TestimonialServiceError(
      "The referenced media must be an image inside the Orvanta media folder.",
      400,
    );
  }
}

export async function createTestimonial(
  input: ValidatedTestimonialInput,
) {
  await validateMediaReference(input.mediaAssetId);
  return Testimonial.create(input);
}

export async function getTestimonials(
  page = 1,
  publishedOnly = false,
) {
  assertValidPage(page);

  const parsedPage = parsePositiveInteger(page, {
    defaultValue: 1,
  });

  const currentPage = parsedPage ?? 1;
  const filter = publishedOnly ? { status: "published" } : {};
  const skip = (currentPage - 1) * TESTIMONIALS_PAGE_SIZE;

  const [items, total] = await Promise.all([
    Testimonial.find(filter)
      .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
      .skip(skip)
      .limit(TESTIMONIALS_PAGE_SIZE)
      .lean(),
    Testimonial.countDocuments(filter),
  ]);

  return {
    items,
    pagination: createPaginationMeta(
      currentPage,
      TESTIMONIALS_PAGE_SIZE,
      total,
    ),
  };
}

export async function getTestimonialById(id: string) {
  assertValidId(id);

  const testimonial = await Testimonial.findById(id);

  if (!testimonial) {
    throw new TestimonialServiceError("Testimonial not found.", 404);
  }

  return testimonial;
}

export async function getPublishedTestimonialById(id: string) {
  assertValidId(id);

  const testimonial = await Testimonial.findOne({
    _id: id,
    status: "published",
  });

  if (!testimonial) {
    throw new TestimonialServiceError("Testimonial not found.", 404);
  }

  return testimonial;
}

export async function updateTestimonial(
  id: string,
  input: ValidatedTestimonialInput,
) {
  assertValidId(id);
  await validateMediaReference(input.mediaAssetId);

  const testimonial = await Testimonial.findByIdAndUpdate(id, input, {
    new: true,
    runValidators: true,
  });

  if (!testimonial) {
    throw new TestimonialServiceError("Testimonial not found.", 404);
  }

  return testimonial;
}

export async function deleteTestimonial(id: string): Promise<void> {
  assertValidId(id);

  const testimonial = await Testimonial.findById(id);

  if (!testimonial) {
    throw new TestimonialServiceError("Testimonial not found.", 404);
  }

  if (testimonial.mediaAssetId) {
    throw new TestimonialServiceError(
      "This testimonial references media. Remove the media reference before deleting the testimonial.",
      409,
    );
  }

  await Testimonial.findByIdAndDelete(id);
}

export function parseTestimonialsPage(value: unknown): number {
  const page = parsePositiveInteger(value, {
    defaultValue: 1,
  });

  if (page === null) {
    throw new TestimonialServiceError("Invalid page number.", 400);
  }

  return page;
}
