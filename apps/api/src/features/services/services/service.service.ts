
import mongoose from "mongoose";

import {
  createPaginationMeta,
  parsePositiveInteger,
} from "../../../shared/pagination/pagination.utils";
import { Media } from "../../media/models/media.model";
import { Service, type ServiceDocument } from "../models/service.model";
import type { ValidatedServiceInput } from "../validators/service.validator";

export const SERVICES_PAGE_SIZE = 10;

export class ServiceServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ServiceServiceError";
  }
}

function assertValidId(id: string): void {
  if (!mongoose.isValidObjectId(id)) {
    throw new ServiceServiceError("Invalid service ID.", 400);
  }
}

function assertValidPage(page: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new ServiceServiceError("Invalid page number.", 400);
  }
}

async function validateMediaReference(
  mediaAssetId: string | null,
): Promise<void> {
  if (mediaAssetId === null) return;

  const media = await Media.findById(mediaAssetId).lean();

  if (!media) {
    throw new ServiceServiceError("Referenced media was not found.", 400);
  }

  const mediaRecord = media as unknown as Record<string, unknown>;
  const resourceType = mediaRecord.resourceType;
  const mimeType = mediaRecord.mimeType;

  if (
    resourceType !== "image" &&
    (typeof mimeType !== "string" || !mimeType.startsWith("image/"))
  ) {
    throw new ServiceServiceError(
      "The referenced media must be an image.",
      400,
    );
  }
}

function normalizeDuplicateError(error: unknown): never {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    throw new ServiceServiceError(
      "A service with this slug already exists.",
      409,
    );
  }

  throw error;
}

export async function createService(
  input: ValidatedServiceInput,
): Promise<ServiceDocument> {
  await validateMediaReference(input.mediaAssetId);

  try {
    return await Service.create(input);
  } catch (error) {
    normalizeDuplicateError(error);
  }
}


export async function getServices(
  page = 1,
  publishedOnly = false,
) {
  assertValidPage(page);

  const filter = publishedOnly ? { status: "published" } : {};
  const total = await Service.countDocuments(filter);

  const parsedPage = parsePositiveInteger(page, {
    defaultValue: 1,
  });

  const pagination = parsedPage ?? 1;
  const skip = (pagination - 1) * SERVICES_PAGE_SIZE;

  const items = await Service.find(filter)
    .sort({ displayOrder: 1, createdAt: -1, _id: 1 })
    .skip(skip)
    .limit(SERVICES_PAGE_SIZE)
    .lean();

  const services = await Promise.all(
    items.map(async (item) => {
      const mediaAssetId = item.mediaAssetId;

      const media = mediaAssetId
        ? await Media.findById(mediaAssetId)
            .select("secureUrl displayName altText resourceType -_id")
            .lean()
        : null;

      return {
        ...item,
        media:
          media && media.resourceType === "image"
            ? {
                url: media.secureUrl,
                displayName: media.displayName,
                altText: media.altText,
              }
            : null,
      };
    }),
  );

  return {
    items: services,
    pagination: createPaginationMeta(
      pagination,
      SERVICES_PAGE_SIZE,
      total,
    ),
  };
}


export async function getServiceById(
  id: string,
): Promise<ServiceDocument | null> {
  assertValidId(id);
  return Service.findById(id);
}

export async function getPublishedServiceById(
  id: string,
): Promise<ServiceDocument> {
  assertValidId(id);

  const service = await Service.findOne({
    _id: id,
    status: "published",
  });

  if (!service) {
    throw new ServiceServiceError("Service not found.", 404);
  }

  return service;
}

export async function getServiceBySlug(
  slug: string,
  publishedOnly = false,
) {
  const normalizedSlug = slug.trim().toLowerCase();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedSlug)) {
    throw new ServiceServiceError("Invalid service slug.", 400);
  }

  const filter: Record<string, unknown> = { slug: normalizedSlug };

  if (publishedOnly) {
    filter.status = "published";
  }

  return Service.findOne(filter);
}

export async function updateService(
  id: string,
  input: ValidatedServiceInput,
): Promise<ServiceDocument> {
  assertValidId(id);
  await validateMediaReference(input.mediaAssetId);

  try {
    const service = await Service.findByIdAndUpdate(id, input, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      throw new ServiceServiceError("Service not found.", 404);
    }

    return service;
  } catch (error) {
    normalizeDuplicateError(error);
  }
}

export async function deleteService(id: string): Promise<void> {
  assertValidId(id);

  const service = await Service.findById(id);

  if (!service) {
    throw new ServiceServiceError("Service not found.", 404);
  }

  if (service.mediaAssetId) {
    throw new ServiceServiceError(
      "This service references media. Remove the media reference before deleting the service.",
      409,
    );
  }

  await Service.findByIdAndDelete(id);
}

export function parseServicesPage(value: unknown): number {
  try {
    const page = parsePositiveInteger(value, {
      defaultValue: 1,
    });

    if (page === null) {
      throw new ServiceServiceError("Invalid page number.", 400);
    }

    return page;
  } catch (error) {
    if (error instanceof ServiceServiceError) {
      throw error;
    }

    throw new ServiceServiceError("Invalid page number.", 400);
  }
}
