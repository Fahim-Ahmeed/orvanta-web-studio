import type { ValidationResult } from "../../../shared/validation/validation.types";

export type ClientPartnerType = "client" | "partner";
export type ClientPartnerStatus = "draft" | "published";

export interface ClientPartnerInput {
  name: string;
  type?: ClientPartnerType;
  description?: string;
  websiteUrl?: string;
  logoAssetId?: string;
  displayOrder?: number;
  status?: ClientPartnerStatus;
}

export interface ValidatedClientPartnerInput {
  name: string;
  type: ClientPartnerType;
  description: string;
  websiteUrl: string;
  logoAssetId: string;
  displayOrder: number;
  status: ClientPartnerStatus;
}

const allowedFields = new Set([
  "name",
  "type",
  "description",
  "websiteUrl",
  "logoAssetId",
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

function isValidOptionalUrl(value: string): boolean {
  if (!value) return true;

  try {
    const url = new URL(value);
    return (
      (url.protocol === "http:" || url.protocol === "https:") &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

export function validateClientPartnerInput(
  input: unknown,
): ValidationResult<ValidatedClientPartnerInput> {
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

  if (typeof input.name !== "string") {
    return {
      success: false,
      message: "name must be a string.",
    };
  }

  const name = input.name.trim();

  if (name.length < 2 || name.length > 150) {
    return {
      success: false,
      message: "name must contain 2-150 characters.",
    };
  }

  const type = input.type ?? "client";

  if (type !== "client" && type !== "partner") {
    return {
      success: false,
      message: "type must be either client or partner.",
    };
  }

  const description = input.description ?? "";

  if (
    typeof description !== "string" ||
    description.trim().length > 1000
  ) {
    return {
      success: false,
      message: "description must not exceed 1000 characters.",
    };
  }

  const websiteUrl = input.websiteUrl ?? "";

  if (
    typeof websiteUrl !== "string" ||
    websiteUrl.trim().length > 2048 ||
    !isValidOptionalUrl(websiteUrl.trim())
  ) {
    return {
      success: false,
      message: "websiteUrl must be a valid HTTP or HTTPS URL.",
    };
  }

  const logoAssetId = input.logoAssetId ?? "";

  if (
    typeof logoAssetId !== "string" ||
    logoAssetId.trim().length > 255
  ) {
    return {
      success: false,
      message: "logoAssetId must be a string not exceeding 255 characters.",
    };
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

  const status = input.status ?? "draft";

  if (status !== "draft" && status !== "published") {
    return {
      success: false,
      message: "status must be either draft or published.",
    };
  }

  return {
    success: true,
    data: {
      name,
      type,
      description: description.trim(),
      websiteUrl: websiteUrl.trim(),
      logoAssetId: logoAssetId.trim(),
      displayOrder,
      status,
    },
  };
}
