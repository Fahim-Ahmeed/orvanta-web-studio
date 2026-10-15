
import type { ValidationResult } from "../../../shared/validation/validation.types";

export type SkillStatus = "draft" | "published";

export interface SkillInput {
  name: string;
  category: string;
  description?: string;
  level?: string;
  displayOrder?: number;
  status?: SkillStatus;
}

export interface ValidatedSkillInput {
  name: string;
  category: string;
  description: string;
  level: string;
  displayOrder: number;
  status: SkillStatus;
}

const allowedFields = new Set([
  "name",
  "category",
  "description",
  "level",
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

export function validateSkillInput(
  input: unknown,
): ValidationResult<ValidatedSkillInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid skill object is required.",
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

  const name =
    typeof input.name === "string"
      ? input.name.trim()
      : "";

  const category =
    typeof input.category === "string"
      ? input.category.trim()
      : "";

  if (name.length < 1 || name.length > 100) {
    return {
      success: false,
      message: "Name must be between 1 and 100 characters.",
    };
  }

  if (category.length < 1 || category.length > 100) {
    return {
      success: false,
      message: "Category must be between 1 and 100 characters.",
    };
  }

  if (
    input.name === undefined ||
    typeof input.name !== "string" ||
    input.category === undefined ||
    typeof input.category !== "string"
  ) {
    return {
      success: false,
      message: "Name and category are required strings.",
    };
  }

  const description =
    input.description === undefined
      ? ""
      : input.description;

  const level =
    input.level === undefined ? "" : input.level;

  if (
    typeof description !== "string" ||
    description.trim().length > 1000
  ) {
    return {
      success: false,
      message: "Description must not exceed 1000 characters.",
    };
  }

  if (
    typeof level !== "string" ||
    level.trim().length > 50
  ) {
    return {
      success: false,
      message: "Level must not exceed 50 characters.",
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
      name,
      category,
      description: description.trim(),
      level: level.trim(),
      displayOrder,
      status,
    },
  };
}
