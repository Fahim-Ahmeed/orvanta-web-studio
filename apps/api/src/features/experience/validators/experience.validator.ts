
import type { ValidationResult } from "../../../shared/validation/validation.types";

export type ExperienceStatus = "draft" | "published";

export interface ExperienceInput {
  title: string;
  organisation: string;
  description?: string;
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean;
  displayOrder?: number;
  status?: ExperienceStatus;
}

export interface ValidatedExperienceInput {
  title: string;
  organisation: string;
  description: string;
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
  displayOrder: number;
  status: ExperienceStatus;
}

const allowedFields = new Set([
  "title",
  "organisation",
  "description",
  "startDate",
  "endDate",
  "isCurrent",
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

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  // Require an ISO date (YYYY-MM-DD) or a full ISO timestamp.
  const isIsoDate = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const isIsoTimestamp =
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value);

  if (!isIsoDate && !isIsoTimestamp) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  // Reject impossible calendar dates such as 2026-02-30.
  if (isIsoDate && date.toISOString().slice(0, 10) !== value) {
    return null;
  }

  return date;
}

export function validateExperienceInput(
  input: unknown,
): ValidationResult<ValidatedExperienceInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid experience object is required.",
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

  if (
    typeof input.title !== "string" ||
    typeof input.organisation !== "string"
  ) {
    return {
      success: false,
      message: "Title and organisation are required strings.",
    };
  }

  const title = input.title.trim();
  const organisation = input.organisation.trim();

  if (title.length < 1 || title.length > 150) {
    return {
      success: false,
      message: "Title must be between 1 and 150 characters.",
    };
  }

  if (
    organisation.length < 1 ||
    organisation.length > 150
  ) {
    return {
      success: false,
      message: "Organisation must be between 1 and 150 characters.",
    };
  }

  const description =
    input.description === undefined ? "" : input.description;

  if (
    typeof description !== "string" ||
    description.trim().length > 5000
  ) {
    return {
      success: false,
      message: "Description must not exceed 5000 characters.",
    };
  }

  const startDate = parseDate(input.startDate);

  if (!startDate) {
    return {
      success: false,
      message: "Start date must be a valid ISO date or timestamp.",
    };
  }

  const isCurrent = input.isCurrent ?? false;

  if (typeof isCurrent !== "boolean") {
    return {
      success: false,
      message: "isCurrent must be a boolean.",
    };
  }

  let endDate: Date | null = null;

  if (input.endDate !== undefined && input.endDate !== null) {
    endDate = parseDate(input.endDate);

    if (!endDate) {
      return {
        success: false,
        message: "End date must be a valid ISO date or timestamp.",
      };
    }
  }

  if (isCurrent && endDate !== null) {
    return {
      success: false,
      message: "Current experience must not have an end date.",
    };
  }

  if (!isCurrent && endDate === null) {
    return {
      success: false,
      message: "End date is required for a completed experience.",
    };
  }

  if (endDate && endDate.getTime() < startDate.getTime()) {
    return {
      success: false,
      message: "End date cannot be earlier than start date.",
    };
  }

  const displayOrder = input.displayOrder ?? 0;

  if (
    typeof displayOrder !== "number" ||
    !Number.isSafeInteger(displayOrder) ||
    displayOrder < 0
  ) {
    return {
      success: false,
      message: "Display order must be a non-negative integer.",
    };
  }

  const status = input.status ?? "draft";

  if (status !== "draft" && status !== "published") {
    return {
      success: false,
      message: "Status must be draft or published.",
    };
  }

  return {
    success: true,
    data: {
      title,
      organisation,
      description: description.trim(),
      startDate,
      endDate,
      isCurrent,
      displayOrder,
      status,
    },
  };
}
