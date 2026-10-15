
import type { ValidationResult } from "../../../shared/validation/validation.types";

export type ServiceStatus = "draft" | "published";

export interface ServiceInput {
  title: string;
  slug: string;
  description: string;
  icon?: string;
  mediaAssetId?: string | null;
  displayOrder?: number;
  status?: ServiceStatus;
}

export interface ValidatedServiceInput {
  title: string;
  slug: string;
  description: string;
  icon: string;
  mediaAssetId: string | null;
  displayOrder: number;
  status: ServiceStatus;
}

const allowedFields = new Set([
  "title",
  "slug",
  "description",
  "icon",
  "mediaAssetId",
  "displayOrder",
  "status",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function requiredString(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (typeof value !== "string") {
    return `${field} must be a string.`;
  }

  const normalized = value.trim();

  if (!normalized) {
    return `${field} is required.`;
  }

  if (normalized.length > maxLength) {
    return `${field} must not exceed ${maxLength} characters.`;
  }

  return null;
}

export function validateServiceInput(
  input: unknown,
): ValidationResult<ValidatedServiceInput> {
  if (!isRecord(input)) {
    return { success: false, message: "Request body must be an object." };
  }

  for (const key of Object.keys(input)) {
    if (!allowedFields.has(key)) {
      return {
        success: false,
        message: `Unknown field: ${key}.`,
      };
    }
  }

  const titleError = requiredString(input.title, "title", 150);
  if (titleError) {
    return { success: false, message: titleError };
  }

  const slugError = requiredString(input.slug, "slug", 160);
  if (slugError) {
    return { success: false, message: slugError };
  }

  const descriptionError = requiredString(
    input.description,
    "description",
    5000,
  );
  if (descriptionError) {
    return { success: false, message: descriptionError };
  }

  const title = (input.title as string).trim();
  const slug = (input.slug as string).trim().toLowerCase();
  const description = (input.description as string).trim();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      success: false,
      message:
        "slug must contain lowercase letters, numbers, and single hyphens between words.",
    };
  }

  let icon = "";

  if (input.icon !== undefined) {
    if (typeof input.icon !== "string") {
      return { success: false, message: "icon must be a string." };
    }

    icon = input.icon.trim();

    if (icon.length > 100) {
      return {
        success: false,
        message: "icon must not exceed 100 characters.",
      };
    }
  }

  let mediaAssetId: string | null = null;

  if (input.mediaAssetId !== undefined && input.mediaAssetId !== null) {
    if (
      typeof input.mediaAssetId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(input.mediaAssetId)
    ) {
      return {
        success: false,
        message: "mediaAssetId must be a valid media ID or null.",
      };
    }

    mediaAssetId = input.mediaAssetId;
  }

  let displayOrder = 0;

  if (input.displayOrder !== undefined) {
    if (
      typeof input.displayOrder !== "number" ||
      !Number.isSafeInteger(input.displayOrder) ||
      input.displayOrder < 0
    ) {
      return {
        success: false,
        message: "displayOrder must be a non-negative integer.",
      };
    }

    displayOrder = input.displayOrder;
  }

  let status: ServiceStatus = "draft";

  if (input.status !== undefined) {
    if (input.status !== "draft" && input.status !== "published") {
      return {
        success: false,
        message: "status must be either draft or published.",
      };
    }

    status = input.status;
  }

  return {
    success: true,
    data: {
      title,
      slug,
      description,
      icon,
      mediaAssetId,
      displayOrder,
      status,
    },
  };
}
