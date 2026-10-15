
import type {
  ValidationResult,
} from "../../../shared/validation/validation.types";

export type StatisticsStatus = "draft" | "published";

export interface StatisticsInput {
  label: string;
  value: number;
  displayOrder?: number;
  status?: StatisticsStatus;
}

export interface ValidatedStatisticsInput {
  label: string;
  value: number;
  displayOrder: number;
  status: StatisticsStatus;
}

const allowedFields = new Set([
  "label",
  "value",
  "displayOrder",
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

export function validateStatisticsInput(
  input: unknown,
): ValidationResult<ValidatedStatisticsInput> {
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

  if (typeof input.label !== "string") {
    return {
      success: false,
      message: "label must be a string.",
    };
  }

  const label = input.label.trim();

  if (!label) {
    return {
      success: false,
      message: "label is required.",
    };
  }

  if (label.length > 100) {
    return {
      success: false,
      message: "label must not exceed 100 characters.",
    };
  }

  if (
    typeof input.value !== "number" ||
    !Number.isSafeInteger(input.value) ||
    input.value < 0
  ) {
    return {
      success: false,
      message: "value must be a non-negative safe integer.",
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

  let status: StatisticsStatus = "draft";

  if (input.status !== undefined) {
    if (
      input.status !== "draft" &&
      input.status !== "published"
    ) {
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
      label,
      value: input.value,
      displayOrder,
      status,
    },
  };
}
