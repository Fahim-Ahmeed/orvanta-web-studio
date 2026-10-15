
import type { ValidationResult } from "../../../shared/validation/validation.types";
import type { DesignTokens } from "../models/design-settings.model";

const ALLOWED_ROOT_FIELDS = new Set([
  "typography",
  "colors",
  "spacing",
]);

const ALLOWED_FIELDS = {
  typography: new Set([
    "bodyFont",
    "headingFont",
    "baseFontSize",
    "headingScale",
    "lineHeight",
  ]),
  colors: new Set([
    "primary",
    "secondary",
    "accent",
    "background",
    "surface",
    "foreground",
    "muted",
    "border",
  ]),
  spacing: new Set([
    "sectionY",
    "sectionGap",
    "contentGap",
    "containerMaxWidth",
  ]),
};

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function hasOnlyAllowedFields(
  value: Record<string, unknown>,
  allowed: Set<string>,
): boolean {
  return Object.keys(value).every((key) => allowed.has(key));
}

function validateNumber(
  value: unknown,
  min: number,
  max: number,
  field: string,
): string | null {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < min ||
    value > max
  ) {
    return `${field} must be a number between ${min} and ${max}.`;
  }

  return null;
}

function validateInteger(
  value: unknown,
  min: number,
  max: number,
  field: string,
): string | null {
  const error = validateNumber(value, min, max, field);

  if (error) {
    return error;
  }

  if (!Number.isInteger(value)) {
    return `${field} must be an integer.`;
  }

  return null;
}

function validateColors(
  input: Record<string, unknown>,
): string | null {
  for (const field of ALLOWED_FIELDS.colors) {
    const value = input[field];

    if (
      typeof value !== "string" ||
      !/^#[0-9a-fA-F]{6}$/.test(value)
    ) {
      return `${field} must be a valid six-digit hex color.`;
    }
  }

  return null;
}

export function validateDesignSettingsInput(
  input: unknown,
): ValidationResult<DesignTokens> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "Design settings must be an object.",
    };
  }

  if (!hasOnlyAllowedFields(input, ALLOWED_ROOT_FIELDS)) {
    return {
      success: false,
      message: "Design settings contain unsupported fields.",
    };
  }

  for (const field of ALLOWED_ROOT_FIELDS) {
    if (!isRecord(input[field])) {
      return {
        success: false,
        message: `${field} settings are required.`,
      };
    }

    if (
      !hasOnlyAllowedFields(
        input[field],
        ALLOWED_FIELDS[field as keyof typeof ALLOWED_FIELDS],
      )
    ) {
      return {
        success: false,
        message: `${field} contains unsupported fields.`,
      };
    }
  }

  const typography = input.typography as Record<string, unknown>;
  const colors = input.colors as Record<string, unknown>;
  const spacing = input.spacing as Record<string, unknown>;

  for (const field of ALLOWED_FIELDS.typography) {
    if (!(field in typography)) {
      return {
        success: false,
        message: `Typography field ${field} is required.`,
      };
    }
  }

  for (const field of ALLOWED_FIELDS.colors) {
    if (!(field in colors)) {
      return {
        success: false,
        message: `Color field ${field} is required.`,
      };
    }
  }

  for (const field of ALLOWED_FIELDS.spacing) {
    if (!(field in spacing)) {
      return {
        success: false,
        message: `Spacing field ${field} is required.`,
      };
    }
  }

  const allowedFonts = ["geist", "inter", "system"];

  for (const field of ["bodyFont", "headingFont"]) {
    if (
      typeof typography[field] !== "string" ||
      !allowedFonts.includes(typography[field] as string)
    ) {
      return {
        success: false,
        message: `${field} must be geist, inter, or system.`,
      };
    }
  }

  const typographyChecks = [
    validateInteger(typography.baseFontSize, 12, 20, "baseFontSize"),
    validateNumber(typography.headingScale, 1.1, 1.5, "headingScale"),
    validateNumber(typography.lineHeight, 1.2, 2, "lineHeight"),
  ];

  const typographyError = typographyChecks.find(Boolean);

  if (typographyError) {
    return { success: false, message: typographyError };
  }

  const colorError = validateColors(colors);

  if (colorError) {
    return { success: false, message: colorError };
  }

  const spacingChecks = [
    validateInteger(spacing.sectionY, 0, 160, "sectionY"),
    validateInteger(spacing.sectionGap, 0, 160, "sectionGap"),
    validateInteger(spacing.contentGap, 0, 96, "contentGap"),
    validateInteger(
      spacing.containerMaxWidth,
      800,
      1800,
      "containerMaxWidth",
    ),
  ];

  const spacingError = spacingChecks.find(Boolean);

  if (spacingError) {
    return { success: false, message: spacingError };
  }

  return {
    success: true,
    data: {
      typography: {
        bodyFont: typography.bodyFont as DesignTokens["typography"]["bodyFont"],
        headingFont: typography.headingFont as DesignTokens["typography"]["headingFont"],
        baseFontSize: typography.baseFontSize as number,
        headingScale: typography.headingScale as number,
        lineHeight: typography.lineHeight as number,
      },
      colors: {
        primary: colors.primary as string,
        secondary: colors.secondary as string,
        accent: colors.accent as string,
        background: colors.background as string,
        surface: colors.surface as string,
        foreground: colors.foreground as string,
        muted: colors.muted as string,
        border: colors.border as string,
      },
      spacing: {
        sectionY: spacing.sectionY as number,
        sectionGap: spacing.sectionGap as number,
        contentGap: spacing.contentGap as number,
        containerMaxWidth: spacing.containerMaxWidth as number,
      },
    },
  };
}
