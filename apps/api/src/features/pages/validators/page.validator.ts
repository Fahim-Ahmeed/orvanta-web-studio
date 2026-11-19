
import type { ValidationResult } from "../../../shared/validation/validation.types";
import {
  validatePageSection,
  type ValidatedPageSection,
} from "./section.validator";

export const PAGE_STATUSES = ["draft", "published"] as const;

export type PageStatus = (typeof PAGE_STATUSES)[number];

export interface ValidatedPageSEO {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
}

export interface ValidatedPage {
  title: string;
  slug: string;
  status: PageStatus;
  sections: ValidatedPageSection[];
  seo: ValidatedPageSEO;
}

export interface PageValidationOptions {
  mode?: "draft" | "publish";
}

const ALLOWED_PAGE_FIELDS = new Set([
  "title",
  "slug",
  "status",
  "sections",
  "seo",
]);

const ALLOWED_SEO_FIELDS = new Set([
  "metaTitle",
  "metaDescription",
  "canonicalUrl",
  "ogTitle",
  "ogDescription",
  "ogImage",
  "noIndex",
]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DEFAULT_SEO: ValidatedPageSEO = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  noIndex: false,
};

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

function validateSEOText(
  value: unknown,
  fieldName: string,
  maxLength: number,
): string | null {
  if (typeof value !== "string") {
    return `${fieldName} must be a string.`;
  }

  if (value.trim().length > maxLength) {
    return `${fieldName} must not exceed ${maxLength} characters.`;
  }

  return null;
}

function validateOptionalHttpUrl(
  value: string,
  fieldName: string,
): string | null {
  if (value.length === 0) {
    return null;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return `${fieldName} must use HTTP or HTTPS.`;
    }

    return null;
  } catch {
    return `${fieldName} must be a valid URL.`;
  }
}

function validateSEO(input: unknown): ValidationResult<ValidatedPageSEO> {
  if (input === undefined || input === null) {
    return {
      success: true,
      data: { ...DEFAULT_SEO },
    };
  }

  if (!isObject(input)) {
    return {
      success: false,
      message: "Page SEO data must be an object.",
    };
  }

  const unknownFields = Object.keys(input).filter(
    (field) => !ALLOWED_SEO_FIELDS.has(field),
  );

  if (unknownFields.length > 0) {
    return {
      success: false,
      message: `Unsupported SEO fields: ${unknownFields.join(", ")}.`,
    };
  }

  const seo: ValidatedPageSEO = {
    ...DEFAULT_SEO,
  };

  const textFields = [
    {
      key: "metaTitle",
      label: "SEO meta title",
      maxLength: 70,
    },
    {
      key: "metaDescription",
      label: "SEO meta description",
      maxLength: 170,
    },
    {
      key: "canonicalUrl",
      label: "Canonical URL",
      maxLength: 500,
    },
    {
      key: "ogTitle",
      label: "Open Graph title",
      maxLength: 70,
    },
    {
      key: "ogDescription",
      label: "Open Graph description",
      maxLength: 200,
    },
    {
      key: "ogImage",
      label: "Open Graph image",
      maxLength: 1000,
    },
  ] as const;

  for (const field of textFields) {
    const value = input[field.key];

    if (value === undefined) {
      continue;
    }

    const error = validateSEOText(
      value,
      field.label,
      field.maxLength,
    );

    if (error) {
      return {
        success: false,
        message: error,
      };
    }

    seo[field.key] = (value as string).trim();
  }

  if (typeof input.noIndex !== "undefined") {
    if (typeof input.noIndex !== "boolean") {
      return {
        success: false,
        message: "SEO noIndex must be a boolean.",
      };
    }

    seo.noIndex = input.noIndex;
  }

  const canonicalUrlError = validateOptionalHttpUrl(
    seo.canonicalUrl,
    "Canonical URL",
  );

  if (canonicalUrlError) {
    return {
      success: false,
      message: canonicalUrlError,
    };
  }

  const ogImageError = validateOptionalHttpUrl(
    seo.ogImage,
    "Open Graph image",
  );

  if (ogImageError) {
    return {
      success: false,
      message: ogImageError,
    };
  }

  return {
    success: true,
    data: seo,
  };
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

  const seoResult = validateSEO(input.seo);

  if (!seoResult.success || !seoResult.data) {
    return {
      success: false,
      message: seoResult.message ?? "Page SEO validation failed.",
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
      seo: seoResult.data,
    },
  };
}
