
import type { ValidationResult } from "../../../shared/validation/validation.types";

export type AboutStatus = "draft" | "published";

export interface AboutInput {
  companyName?: string;
  tagline?: string;
  introduction?: string;
  mission?: string;
  vision?: string;
  values?: string[];
  logoAssetId?: string;
  coverImageAssetId?: string;
  status?: AboutStatus;
}

export type ValidatedAboutInput = AboutInput;

const stringLimits = {
  companyName: 150,
  tagline: 200,
  introduction: 5000,
  mission: 3000,
  vision: 3000,
  logoAssetId: 255,
  coverImageAssetId: 255,
} as const;

const allowedFields = new Set([
  ...Object.keys(stringLimits),
  "values",
  "status",
]);

function isRecord(
  input: unknown,
): input is Record<string, unknown> {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input)
  );
}

function validateAbout(
  input: unknown,
  partial: boolean,
): ValidationResult<ValidatedAboutInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid company profile object is required.",
    };
  }

  if (
    Object.keys(input).some(
      (key) => !allowedFields.has(key),
    )
  ) {
    return {
      success: false,
      message: "The request contains unsupported fields.",
    };
  }

  const data: ValidatedAboutInput = {};

  for (const field of Object.keys(stringLimits) as Array<
    keyof typeof stringLimits
  >) {
    const value = input[field];

    if (value === undefined) {
      if (!partial && (field === "companyName" || field === "introduction")) {
        return {
          success: false,
          message: `${field} is required.`,
        };
      }

      continue;
    }

    if (typeof value !== "string") {
      return {
        success: false,
        message: `${field} must be a string.`,
      };
    }

    const normalized = value.trim();
    const maxLength = stringLimits[field];

    if (normalized.length > maxLength) {
      return {
        success: false,
        message: `${field} cannot exceed ${maxLength} characters.`,
      };
    }

    if (
      (field === "companyName" &&
        normalized.length < 2) ||
      (field === "introduction" &&
        normalized.length < 10)
    ) {
      return {
        success: false,
        message: `${field} is too short.`,
      };
    }

    data[field] = normalized;
  }

  if (input.values !== undefined) {
    if (
      !Array.isArray(input.values) ||
      input.values.length > 20 ||
      !input.values.every(
        (value) =>
          typeof value === "string" &&
          value.trim().length > 0 &&
          value.trim().length <= 200,
      )
    ) {
      return {
        success: false,
        message:
          "Values must be an array of up to 20 non-empty strings, each up to 200 characters.",
      };
    }

    data.values = input.values.map((value) => value.trim());
  }

  if (input.status !== undefined) {
    if (
      input.status !== "draft" &&
      input.status !== "published"
    ) {
      return {
        success: false,
        message: "Status must be draft or published.",
      };
    }

    data.status = input.status;
  }

  if (!partial && input.status === undefined) {
    data.status = "draft";
  }

  return {
    success: true,
    data,
  };
}

export function validateCreateAboutInput(
  input: unknown,
): ValidationResult<ValidatedAboutInput> {
  return validateAbout(input, false);
}

export function validateUpdateAboutInput(
  input: unknown,
): ValidationResult<ValidatedAboutInput> {
  return validateAbout(input, true);
}
