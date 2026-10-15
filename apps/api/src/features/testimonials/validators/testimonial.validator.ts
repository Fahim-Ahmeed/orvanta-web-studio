import type { ValidationResult } from "../../../shared/validation/validation.types";

export type TestimonialStatus = "draft" | "published";

export interface TestimonialInput {
  reviewerName: string;
  roleCompany?: string;
  content: string;
  mediaAssetId?: string | null;
  rating?: number | null;
  displayOrder?: number;
  status?: TestimonialStatus;
}

export interface ValidatedTestimonialInput {
  reviewerName: string;
  roleCompany: string;
  content: string;
  mediaAssetId: string | null;
  rating: number | null;
  displayOrder: number;
  status: TestimonialStatus;
}

export type TestimonialValidationResult =
  | {
      success: true;
      data: ValidatedTestimonialInput;
    }
  | {
      success: false;
      message: string;
    };

const allowedFields = new Set([
  "reviewerName",
  "roleCompany",
  "content",
  "mediaAssetId",
  "rating",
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

export function validateTestimonialInput(
  input: unknown,
): TestimonialValidationResult {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "Request body must be an object.",
    };
  }

  for (const key of Object.keys(input)) {
    if (!allowedFields.has(key)) {
      return {
        success: false,
        message: `Unknown field: ${key}.`,
      };
    }
  }

  if (typeof input.reviewerName !== "string") {
    return {
      success: false,
      message: "reviewerName must be a string.",
    };
  }

  const reviewerName = input.reviewerName.trim();

  if (reviewerName.length < 1 || reviewerName.length > 150) {
    return {
      success: false,
      message: "reviewerName must contain 1-150 characters.",
    };
  }

  const roleCompany = input.roleCompany ?? "";

  if (
    typeof roleCompany !== "string" ||
    roleCompany.trim().length > 150
  ) {
    return {
      success: false,
      message: "roleCompany must be a string not exceeding 150 characters.",
    };
  }

  if (typeof input.content !== "string") {
    return {
      success: false,
      message: "content must be a string.",
    };
  }

  const content = input.content.trim();

  if (content.length < 1 || content.length > 3000) {
    return {
      success: false,
      message: "content must contain 1-3000 characters.",
    };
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

  let rating: number | null = null;

  if (input.rating !== undefined && input.rating !== null) {
    if (
      typeof input.rating !== "number" ||
      !Number.isSafeInteger(input.rating) ||
      input.rating < 1 ||
      input.rating > 5
    ) {
      return {
        success: false,
        message: "rating must be an integer between 1 and 5, or null.",
      };
    }

    rating = input.rating;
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

  let status: TestimonialStatus = "draft";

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
      reviewerName,
      roleCompany: roleCompany.trim(),
      content,
      mediaAssetId,
      rating,
      displayOrder,
      status,
    },
  };
}
