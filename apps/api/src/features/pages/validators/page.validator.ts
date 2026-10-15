
import type { ValidationResult } from "../../../shared/validation/validation.types";
import {
  validatePageSection,
  type ValidatedPageSection,
} from "./section.validator";

export const PAGE_STATUSES = ["draft", "published"] as const;

export type PageStatus = (typeof PAGE_STATUSES)[number];

export interface ValidatedPage {
  title: string;
  slug: string;
  status: PageStatus;
  sections: ValidatedPageSection[];
}

export interface PageValidationOptions {
  mode?: "draft" | "publish";
}

const ALLOWED_PAGE_FIELDS = new Set([
  "title",
  "slug",
  "status",
  "sections",
]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validateTitle(value: unknown): string | null {
  if (typeof value !== "string") {
    return "Page title must be a string.";
  }

  const title = value.trim();

  if (title.length === 0) {
    return "Page title is required.";
  }

  if (title.length > 150) {
    return "Page title must not exceed 150 characters.";
  }

  return null;
}

function validateSlug(value: unknown): string | null {
  if (typeof value !== "string") {
    return "Page slug must be a string.";
  }

  const slug = value.trim();

  if (slug.length === 0) {
    return "Page slug is required.";
  }

  if (slug.length > 100) {
    return "Page slug must not exceed 100 characters.";
  }

  if (!SLUG_PATTERN.test(slug)) {
    return (
      "Page slug may contain lowercase letters, numbers, " +
      "and single hyphens between segments."
    );
  }

  return null;
}

export function validatePage(
  input: unknown,
  options: PageValidationOptions = {},
): ValidationResult<ValidatedPage> {
  if (!isObject(input)) {
    return {
      success: false,
      message: "Page data must be an object.",
    };
  }

  const unknownFields = Object.keys(input).filter(
    (field) => !ALLOWED_PAGE_FIELDS.has(field),
  );

  if (unknownFields.length > 0) {
    return {
      success: false,
      message: `Unsupported page fields: ${unknownFields.join(", ")}.`,
    };
  }

  const titleError = validateTitle(input.title);

  if (titleError) {
    return { success: false, message: titleError };
  }

  const slugError = validateSlug(input.slug);

  if (slugError) {
    return { success: false, message: slugError };
  }

  const status = input.status ?? "draft";

  if (
    typeof status !== "string" ||
    !PAGE_STATUSES.includes(status as PageStatus)
  ) {
    return {
      success: false,
      message: "Page status must be draft or published.",
    };
  }

  if (!Array.isArray(input.sections)) {
    return {
      success: false,
      message: "Page sections must be an array.",
    };
  }

  const sections: ValidatedPageSection[] = [];
  const sectionIds = new Set<string>();
  const displayOrders = new Set<number>();

  for (const [index, sectionInput] of input.sections.entries()) {
    const sectionResult = validatePageSection(sectionInput);

    if (!sectionResult.success || !sectionResult.data) {
      return {
        success: false,
        message:
          `Invalid section at index ${index}: ` +
          (sectionResult.message ?? "Section validation failed."),
      };
    }

    const section = sectionResult.data;

    if (sectionIds.has(section.id)) {
      return {
        success: false,
        message: `Duplicate section ID: ${section.id}.`,
      };
    }

    if (displayOrders.has(section.displayOrder)) {
      return {
        success: false,
        message:
          `Duplicate displayOrder ${section.displayOrder} ` +
          "is not allowed.",
      };
    }

    sectionIds.add(section.id);
    displayOrders.add(section.displayOrder);
    sections.push(section);
  }

  const orderedSections = [...sections].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  for (const [index, section] of orderedSections.entries()) {
    if (section.displayOrder !== index) {
      return {
        success: false,
        message:
          "Section displayOrder values must be consecutive, starting at 0.",
      };
    }
  }

  if (
    options.mode === "publish" &&
    !sections.some((section) => section.enabled)
  ) {
    return {
      success: false,
      message: "A page must have at least one enabled section to publish.",
    };
  }

  return {
    success: true,
    data: {
      title: (input.title as string).trim(),
      slug: (input.slug as string).trim(),
      status: status as PageStatus,
      sections: orderedSections,
    },
  };
}
