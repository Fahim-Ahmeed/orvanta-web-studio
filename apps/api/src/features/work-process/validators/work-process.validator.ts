
import type {
  ValidationResult,
} from "../../../shared/validation/validation.types";

export type WorkProcessStatus = "draft" | "published";

export interface WorkProcessInput {
  title: string;
  description: string;
  displayOrder?: number;
  status?: WorkProcessStatus;
}

export interface ValidatedWorkProcessInput {
  title: string;
  description: string;
  displayOrder: number;
  status: WorkProcessStatus;
}

const allowedFields = new Set([
  "title",
  "description",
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

export function validateWorkProcessInput(
  input: unknown,
): ValidationResult<ValidatedWorkProcessInput> {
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

  if (typeof input.title !== "string") {
    return {
      success: false,
      message: "title must be a string.",
    };
  }

  const title = input.title.trim();

  if (!title) {
    return {
      success: false,
      message: "title is required.",
    };
  }

  if (title.length > 120) {
    return {
      success: false,
      message: "title must not exceed 120 characters.",
    };
  }

  if (typeof input.description !== "string") {
    return {
      success: false,
      message: "description must be a string.",
    };
  }

  const description = input.description.trim();

  if (!description) {
    return {
      success: false,
      message: "description is required.",
    };
  }

  if (description.length > 1000) {
    return {
      success: false,
      message: "description must not exceed 1000 characters.",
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

  let status: WorkProcessStatus = "draft";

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
      title,
      description,
      displayOrder,
      status,
    },
  };
}
