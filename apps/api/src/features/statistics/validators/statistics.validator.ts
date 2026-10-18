
import type {
  ValidationResult,
} from "../../../shared/validation/validation.types";

export type StatisticsStatus = "draft" | "published";
export type StatisticsPrefix = "" | "\u09F3" | "$" | "\u20AC";

export type StatisticsSuffix = "" | "+" | "%" | "x";

export interface StatisticsInput {
  label: string;
  value: number;
  prefix?: StatisticsPrefix;
  suffix?: StatisticsSuffix;
  displayOrder?: number;
  status?: StatisticsStatus;
}

export interface ValidatedStatisticsInput {
  label: string;
  value: number;
  prefix: StatisticsPrefix;
  suffix: StatisticsSuffix;
  displayOrder: number;
  status: StatisticsStatus;
}

const allowedFields = new Set([
  "label",
  "value",
  "prefix",
  "suffix",
  "displayOrder",
  "status",
]);
const allowedPrefixes: readonly StatisticsPrefix[] = [
  "",
  "\u09F3",
  "$",
  "\u20AC",
];

const allowedSuffixes: readonly StatisticsSuffix[] = [
  "",
  "+",
  "%",
  "x",
];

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

  const prefix = input.prefix === undefined ? "" : input.prefix;
  const suffix = input.suffix === undefined ? "" : input.suffix;

  if (
    typeof prefix !== "string" ||
    !allowedPrefixes.includes(prefix as StatisticsPrefix)
  ) {
    return {
      success: false,
      message: "prefix must be one of the supported prefix symbols.",
    };
  }

  if (
    typeof suffix !== "string" ||
    !allowedSuffixes.includes(suffix as StatisticsSuffix)
  ) {
    return {
      success: false,
      message: "suffix must be one of the supported suffix symbols.",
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
      prefix: prefix as StatisticsPrefix,
      suffix: suffix as StatisticsSuffix,
      displayOrder,
      status,
    },
  };
}
