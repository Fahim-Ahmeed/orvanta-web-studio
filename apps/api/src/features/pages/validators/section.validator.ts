
import type { ValidationResult } from "../../../shared/validation/validation.types";

import {
  isSectionType,
  SECTION_REGISTRY,
  type SectionType,
  type SettingFieldDefinition,
} from "../registry/section-registry";

export interface ValidatedPageSection {
  id: string;
  type: SectionType;
  enabled: boolean;
  displayOrder: number;
  variant: string;
  animationPreset: string;
  settings: Record<string, unknown>;
}

const SECTION_FIELDS = new Set([
  "id",
  "type",
  "enabled",
  "displayOrder",
  "variant",
  "animationPreset",
  "settings",
]);

function isObject(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isValidSafeHref(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return !/[\s\\]/.test(value) && !/[\u0000-\u001f]/.test(value);
  }

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

function validateField(
  fieldName: string,
  value: unknown,
  definition: SettingFieldDefinition,
): string | null {
  if (value === undefined) {
    return definition.required
      ? `${fieldName} is required.`
      : null;
  }

  switch (definition.type) {
    case "string": {
      if (typeof value !== "string") {
        return `${fieldName} must be a string.`;
      }

      if (
        definition.required &&
        value.trim().length === 0
      ) {
        return `${fieldName} cannot be empty.`;
      }

      if (
        definition.maxLength !== undefined &&
        value.length > definition.maxLength
      ) {
        return `${fieldName} cannot exceed ${definition.maxLength} characters.`;
      }

      if (
        fieldName.endsWith("Href") &&
        value.length > 0 &&
        !isValidSafeHref(value)
      ) {
        return `${fieldName} must be a safe HTTPS URL or an internal path.`;
      }

      return null;
    }

    case "boolean":
      return typeof value === "boolean"
        ? null
        : `${fieldName} must be a boolean.`;

    case "number":
      if (
        typeof value !== "number" ||
        !Number.isFinite(value)
      ) {
        return `${fieldName} must be a finite number.`;
      }

      if (
        definition.min !== undefined &&
        value < definition.min
      ) {
        return `${fieldName} must be at least ${definition.min}.`;
      }

      if (
        definition.max !== undefined &&
        value > definition.max
      ) {
        return `${fieldName} must not exceed ${definition.max}.`;
      }

      return null;

    case "string-array":
      if (!Array.isArray(value)) {
        return `${fieldName} must be an array of strings.`;
      }

      if (
        definition.max !== undefined &&
        value.length > definition.max
      ) {
        return `${fieldName} cannot contain more than ${definition.max} items.`;
      }

      if (
        value.some(
          (item) =>
            typeof item !== "string" ||
            item.trim().length === 0 ||
            item.length > 100,
        )
      ) {
        return `${fieldName} must contain non-empty strings of at most 100 characters.`;
      }

      if (new Set(value).size !== value.length) {
        return `${fieldName} cannot contain duplicate values.`;
      }

      return null;

    case "enum":
      if (
        typeof value !== "string" ||
        !definition.options?.includes(value)
      ) {
        return `${fieldName} contains an unsupported value.`;
      }

      return null;

    default:
      return `${fieldName} has an unsupported field definition.`;
  }
}

export function validatePageSection(
  input: unknown,
): ValidationResult<ValidatedPageSection> {
  if (!isObject(input)) {
    return {
      success: false,
      message: "A valid section object is required.",
    };
  }

 const unsupportedFields = Object.keys(input).filter(
  (key) => !SECTION_FIELDS.has(key),
);

if (unsupportedFields.length > 0) {
  return {
    success: false,
    message:
      `The section contains unsupported fields: ${unsupportedFields.join(", ")}.`,
  };
}

  const { id, type, enabled, displayOrder } = input;

  if (
    typeof id !== "string" ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(id)
  ) {
    return {
      success: false,
      message: "Section ID must contain 1–100 letters, numbers, underscores or hyphens.",
    };
  }

  if (!isSectionType(type)) {
    return {
      success: false,
      message: "Unsupported section type.",
    };
  }

  if (typeof enabled !== "boolean") {
    return {
      success: false,
      message: "Section enabled must be a boolean.",
    };
  }

  if (
    typeof displayOrder !== "number" ||
    !Number.isSafeInteger(displayOrder) ||
    displayOrder < 0
  ) {
    return {
      success: false,
      message: "Display order must be a non-negative safe integer.",
    };
  }

  const definition = SECTION_REGISTRY[type];

  const variant =
    input.variant ?? definition.defaultVariant;

  if (
    typeof variant !== "string" ||
    !definition.variants.some(
      (allowedVariant) => allowedVariant === variant,
    )
  ) {
    return {
      success: false,
      message: `Unsupported layout variant for section type "${type}".`,
    };
  }

  const animationPreset =
    input.animationPreset ?? "none";

  if (
    typeof animationPreset !== "string" ||
    !definition.animationPresets.some(
      (preset) => preset === animationPreset,
    )
  ) {
    return {
      success: false,
      message: `Unsupported animation preset for section type "${type}".`,
    };
  }

  const suppliedSettings = input.settings ?? {};

  if (!isObject(suppliedSettings)) {
    return {
      success: false,
      message: "Section settings must be an object.",
    };
  }

  const schema = definition.settingsSchema;

  if (
    Object.keys(suppliedSettings).some(
      (key) => !(key in schema),
    )
  ) {
    return {
      success: false,
      message: "Section settings contain unsupported fields.",
    };
  }

  const settings: Record<string, unknown> = {
    ...definition.defaultSettings,
    ...suppliedSettings,
  };

  for (const [fieldName, fieldDefinition] of Object.entries(
    schema,
  )) {
    const error = validateField(
      fieldName,
      settings[fieldName],
      fieldDefinition,
    );

    if (error) {
      return {
        success: false,
        message: error,
      };
    }
  }

  return {
    success: true,
    data: {
      id,
      type,
      enabled,
      displayOrder,
      variant,
      animationPreset,
      settings,
    },
  };
}
