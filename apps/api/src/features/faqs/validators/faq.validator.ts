
import type {
  ValidationResult,
} from "../../../shared/validation/validation.types";

export type FAQStatus = "draft" | "published";

export interface FAQInput {
  question: string;
  answer: string;
  displayOrder?: number;
  status?: FAQStatus;
}

export interface ValidatedFAQInput {
  question: string;
  answer: string;
  displayOrder: number;
  status: FAQStatus;
}

const allowedFields = new Set([
  "question",
  "answer",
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

export function validateFAQInput(
  input: unknown,
): ValidationResult<ValidatedFAQInput> {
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

  if (typeof input.question !== "string") {
    return {
      success: false,
      message: "question must be a string.",
    };
  }

  const question = input.question.trim();

  if (!question) {
    return {
      success: false,
      message: "question is required.",
    };
  }

  if (question.length > 300) {
    return {
      success: false,
      message: "question must not exceed 300 characters.",
    };
  }

  if (typeof input.answer !== "string") {
    return {
      success: false,
      message: "answer must be a string.",
    };
  }

  const answer = input.answer.trim();

  if (!answer) {
    return {
      success: false,
      message: "answer is required.",
    };
  }

  if (answer.length > 3000) {
    return {
      success: false,
      message: "answer must not exceed 3000 characters.",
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

  let status: FAQStatus = "draft";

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
      question,
      answer,
      displayOrder,
      status,
    },
  };
}
