
import type { ValidationResult } from "../../../shared/validation/validation.types";

import type {
  DesignTokens,
  SiteSettings,
  SiteLink,
  FooterColumn,
  ContactWidgetSettings,
  ContactWidgetItem,
  ContactChannel,
} from "../models/design-settings.model";

// ======================================================
// DESIGN SETTINGS VALIDATION
// ======================================================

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

// ======================================================
// COMMON SITE VALIDATION HELPERS
// ======================================================

const SITE_LINK_FIELDS = new Set([
  "id",
  "label",
  "icon",
  "iconUrl",
  "type",
  "target",
  "pageSlug",
  "visible",
  "displayOrder",
  "openInNewTab",
]);

function validateNonEmptyString(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (
    typeof value !== "string" ||
    value.trim().length === 0 ||
    value.trim().length > maxLength
  ) {
    return `${field} must be a non-empty string of at most ${maxLength} characters.`;
  }

  return null;
}

// ======================================================
// SITE LINK VALIDATION
// ======================================================

function validateSiteLink(
  input: unknown,
  field: string,
): ValidationResult<SiteLink> {
  if (!isRecord(input) || !hasOnlyAllowedFields(input, SITE_LINK_FIELDS)) {
    return {
      success: false,
      message: `${field} must be a valid link object.`,
    };
  }

  const requiredLinkFields = [
    "id",
    "label",
    "type",
    "target",
    "visible",
    "displayOrder",
    "openInNewTab",
  ];

  for (const requiredField of requiredLinkFields) {
    if (!(requiredField in input)) {
      return {
        success: false,
        message: `${field}.${requiredField} is required.`,
      };
    }
  }

  const idError = validateNonEmptyString(input.id, `${field}.id`, 100);
  if (idError) return { success: false, message: idError };

  const labelError = validateNonEmptyString(input.label, `${field}.label`, 80);
  if (labelError) return { success: false, message: labelError };

  if (
    input.type !== "section" &&
    input.type !== "page" &&
    input.type !== "external"
  ) {
    return {
      success: false,
      message: `${field}.type must be section, page, or external.`,
    };
  }

  const icon = input.icon === undefined ? "" : input.icon;
  const iconUrl = input.iconUrl === undefined ? "" : input.iconUrl;

  if (typeof icon !== "string" || icon.length > 40) {
    return {
      success: false,
      message: `${field}.icon must be a string of at most 40 characters.`,
    };
  }

  if (typeof iconUrl !== "string" || iconUrl.length > 2048) {
    return {
      success: false,
      message: `${field}.iconUrl must be a string of at most 2048 characters.`,
    };
  }

  const targetError = validateNonEmptyString(
    input.target,
    `${field}.target`,
    2048,
  );

  if (targetError) return { success: false, message: targetError };

  const target = (input.target as string).trim();

  if (
    input.type === "section" &&
    !/^[A-Za-z][A-Za-z0-9_-]{0,99}$/.test(target)
  ) {
    return {
      success: false,
      message: `${field}.target must be a valid section ID.`,
    };
  }

  if (
    input.type === "page" &&
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(target)
  ) {
    return {
      success: false,
      message: `${field}.target must be a valid page slug.`,
    };
  }

  if (input.type === "external") {
    let parsedUrl: URL;

    try {
      parsedUrl = new URL(target);
    } catch {
      return {
        success: false,
        message: `${field}.target must be a valid external URL.`,
      };
    }

    if (!["https:", "http:", "mailto:", "tel:"].includes(parsedUrl.protocol)) {
      return {
        success: false,
        message: `${field}.target uses an unsupported URL protocol.`,
      };
    }

    if (
      ["https:", "http:"].includes(parsedUrl.protocol) &&
      (!parsedUrl.hostname || parsedUrl.username || parsedUrl.password)
    ) {
      return {
        success: false,
        message: `${field}.target must be a valid HTTP(S) URL without credentials.`,
      };
    }
  }

  let pageSlug: string | undefined;

  if (input.pageSlug !== undefined) {
    if (
      typeof input.pageSlug !== "string" ||
      (input.pageSlug !== "" &&
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.pageSlug))
    ) {
      return {
        success: false,
        message: `${field}.pageSlug must be empty or a valid page slug.`,
      };
    }

    pageSlug = input.pageSlug.trim();
  }

  if (typeof input.visible !== "boolean") {
    return {
      success: false,
      message: `${field}.visible must be a boolean.`,
    };
  }

  if (typeof input.openInNewTab !== "boolean") {
    return {
      success: false,
      message: `${field}.openInNewTab must be a boolean.`,
    };
  }

  const orderError = validateInteger(
    input.displayOrder,
    0,
    10000,
    `${field}.displayOrder`,
  );

  if (orderError) return { success: false, message: orderError };

  return {
    success: true,
    data: {
      id: (input.id as string).trim(),
      label: (input.label as string).trim(),
      icon: icon.trim(),
      iconUrl: iconUrl.trim(),
      type: input.type,
      target,
      ...(pageSlug !== undefined ? { pageSlug } : {}),
      visible: input.visible,
      displayOrder: input.displayOrder as number,
      openInNewTab: input.openInNewTab,
    },
  };
}

function validateSiteLinks(
  input: unknown,
  field: string,
  maxItems: number,
): ValidationResult<SiteLink[]> {
  if (!Array.isArray(input) || input.length > maxItems) {
    return {
      success: false,
      message: `${field} must be an array with at most ${maxItems} items.`,
    };
  }

  const links: SiteLink[] = [];

  for (let index = 0; index < input.length; index += 1) {
    const result = validateSiteLink(input[index], `${field}[${index}]`);

    if (!result.success || !result.data) {
      return {
        success: false,
        message: result.message ?? `Invalid link at ${field}[${index}].`,
      };
    }

    links.push(result.data);
  }

  const ids = links.map((link) => link.id);

  if (new Set(ids).size !== ids.length) {
    return {
      success: false,
      message: `${field} must not contain duplicate IDs.`,
    };
  }

  return { success: true, data: links };
}

// ======================================================
// FOOTER VALIDATION
// ======================================================

function validateFooterColumns(
  input: unknown,
): ValidationResult<FooterColumn[]> {
  if (!Array.isArray(input) || input.length > 10) {
    return {
      success: false,
      message: "footer.columns must contain at most 10 columns.",
    };
  }

  const columns: FooterColumn[] = [];
  const ids = new Set<string>();

  for (let index = 0; index < input.length; index += 1) {
    const field = `footer.columns[${index}]`;
    const column = input[index];

    if (
      !isRecord(column) ||
      !hasOnlyAllowedFields(
        column,
        new Set(["id", "title", "links", "displayOrder", "visible"]),
      )
    ) {
      return { success: false, message: `${field} is invalid.` };
    }

    const idError = validateNonEmptyString(column.id, `${field}.id`, 100);
    if (idError) return { success: false, message: idError };

    const titleError = validateNonEmptyString(column.title, `${field}.title`, 80);
    if (titleError) return { success: false, message: titleError };

    const orderError = validateInteger(
      column.displayOrder,
      0,
      10000,
      `${field}.displayOrder`,
    );

    if (orderError) return { success: false, message: orderError };

    if (typeof column.visible !== "boolean") {
      return {
        success: false,
        message: `${field}.visible must be a boolean.`,
      };
    }

    if (ids.has(column.id as string)) {
      return {
        success: false,
        message: "Footer column IDs must be unique.",
      };
    }

    ids.add(column.id as string);

    const linksResult = validateSiteLinks(column.links, `${field}.links`, 30);

    if (!linksResult.success || !linksResult.data) {
      return {
        success: false,
        message: linksResult.message ?? `Invalid links in ${field}.`,
      };
    }

    columns.push({
      id: (column.id as string).trim(),
      title: (column.title as string).trim(),
      links: linksResult.data,
      displayOrder: column.displayOrder as number,
      visible: column.visible,
    });
  }

  return { success: true, data: columns };
}

// ======================================================
// CONTACT WIDGET VALIDATION
// ======================================================

const CONTACT_WIDGET_FIELDS = new Set([
  "enabled",
  "title",
  "style",
  "scope",
  "position",
  "items",
]);

const CONTACT_WIDGET_ITEM_FIELDS = new Set([
  "id",
  "type",
  "label",
  "target",
  "visible",
  "displayOrder",
]);

function validateContactTarget(
  type: ContactChannel,
  target: string,
  field: string,
): string | null {
  if (!target) return null;

  if (type === "phone") {
    return /^\+?[\d\s().-]{5,30}$/.test(target)
      ? null
      : `${field} must be a valid phone number.`;
  }

  if (type === "email") {
    const email = target.startsWith("mailto:")
      ? target.slice(7)
      : target;

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? null
      : `${field} must be a valid email address.`;
  }

  let url: URL;

  try {
    url = new URL(target);
  } catch {
    return {
      whatsapp: `${field} must be a valid HTTPS wa.me URL.`,
      messenger: `${field} must be a valid HTTPS Messenger URL.`,
      custom: `${field} must be a valid HTTPS URL.`,
      phone: `${field} must be a valid phone number.`,
      email: `${field} must be a valid email address.`,
    }[type];
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    return `${field} must use HTTPS without URL credentials.`;
  }

  if (type === "whatsapp" && url.hostname !== "wa.me") {
    return `${field} must use wa.me.`;
  }

  if (
    type === "messenger" &&
    !["m.me", "www.messenger.com", "messenger.com"].includes(url.hostname)
  ) {
    return `${field} must use an approved Messenger domain.`;
  }

  return null;
}

function validateContactWidget(
  input: unknown,
): ValidationResult<ContactWidgetSettings> {
  if (
    !isRecord(input) ||
    !hasOnlyAllowedFields(input, CONTACT_WIDGET_FIELDS)
  ) {
    return {
      success: false,
      message: "contactWidget settings are invalid.",
    };
  }

  if (typeof input.enabled !== "boolean") {
    return {
      success: false,
      message: "contactWidget.enabled must be a boolean.",
    };
  }

  const titleError = validateNonEmptyString(
    input.title,
    "contactWidget.title",
    100,
  );

  if (titleError) {
    return { success: false, message: titleError };
  }

  if (input.style !== "expand") {
    return {
      success: false,
      message: "contactWidget.style must be expand.",
    };
  }

  if (input.scope !== "all") {
    return {
      success: false,
      message: "contactWidget.scope must be all.",
    };
  }

  if (
    input.position !== "bottom-right" &&
    input.position !== "bottom-left"
  ) {
    return {
      success: false,
      message: "contactWidget.position must be bottom-right or bottom-left.",
    };
  }

  if (!Array.isArray(input.items) || input.items.length > 5) {
    return {
      success: false,
      message: "contactWidget.items must contain at most 5 items.",
    };
  }

  const items: ContactWidgetItem[] = [];
  const ids = new Set<string>();

  for (let index = 0; index < input.items.length; index += 1) {
    const item = input.items[index];
    const field = `contactWidget.items[${index}]`;

    if (
      !isRecord(item) ||
      !hasOnlyAllowedFields(item, CONTACT_WIDGET_ITEM_FIELDS)
    ) {
      return {
        success: false,
        message: `${field} is invalid.`,
      };
    }

    const idError = validateNonEmptyString(
      item.id,
      `${field}.id`,
      100,
    );

    if (idError) {
      return { success: false, message: idError };
    }

    const id = (item.id as string).trim();

    if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
      return {
        success: false,
        message: `${field}.id contains invalid characters.`,
      };
    }

    if (ids.has(id)) {
      return {
        success: false,
        message: "Contact widget item IDs must be unique.",
      };
    }

    ids.add(id);

    const allowedTypes: ContactChannel[] = [
      "whatsapp",
      "phone",
      "email",
      "messenger",
      "custom",
    ];

    if (
      typeof item.type !== "string" ||
      !allowedTypes.includes(item.type as ContactChannel)
    ) {
      return {
        success: false,
        message: `${field}.type is invalid.`,
      };
    }

    const type = item.type as ContactChannel;

    const labelError = validateNonEmptyString(
      item.label,
      `${field}.label`,
      60,
    );

    if (labelError) {
      return { success: false, message: labelError };
    }

    if (
      typeof item.target !== "string" ||
      item.target.length > 2048
    ) {
      return {
        success: false,
        message: `${field}.target must be a string of at most 2048 characters.`,
      };
    }

    const target = item.target.trim();

    const targetError = validateContactTarget(
      type,
      target,
      `${field}.target`,
    );

    if (targetError) {
      return { success: false, message: targetError };
    }

    if (typeof item.visible !== "boolean") {
      return {
        success: false,
        message: `${field}.visible must be a boolean.`,
      };
    }

    const orderError = validateInteger(
      item.displayOrder,
      0,
      100,
      `${field}.displayOrder`,
    );

    if (orderError) {
      return { success: false, message: orderError };
    }

    items.push({
      id,
      type,
      label: (item.label as string).trim(),
      target,
      visible: item.visible,
      displayOrder: item.displayOrder as number,
    });
  }

  return {
    success: true,
    data: {
      enabled: input.enabled,
      title: (input.title as string).trim(),
      style: "expand",
      scope: "all",
      position: input.position,
      items,
    },
  };
}

// ======================================================
// FAVICON URL VALIDATION
// ======================================================

function validateFaviconUrl(value: unknown): ValidationResult<string> {
  if (value === undefined || value === null) {
    return {
      success: true,
      data: "",
    };
  }

  if (typeof value !== "string" || value.length > 2048) {
    return {
      success: false,
      message: "faviconUrl must be a string of at most 2048 characters.",
    };
  }

  const faviconUrl = value.trim();

  // Empty URL means favicon has been removed.
  if (!faviconUrl) {
    return {
      success: true,
      data: "",
    };
  }

  try {
    const parsed = new URL(faviconUrl);

    if (
      !["https:", "http:"].includes(parsed.protocol) ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      throw new Error("Invalid favicon URL");
    }
  } catch {
    return {
      success: false,
      message: "faviconUrl must be a valid HTTP(S) URL.",
    };
  }

  return {
    success: true,
    data: faviconUrl,
  };
}

// ======================================================
// SITE SETTINGS VALIDATION
// ======================================================

export function validateSiteSettingsInput(
  input: unknown,
): ValidationResult<SiteSettings> {
  if (
    !isRecord(input) ||
    !hasOnlyAllowedFields(
      input,
      new Set([
        "homepageSlug",
        "faviconUrl",
        "navigation",
        "footer",
        "contactWidget",
      ]),
    )
  ) {
    return {
      success: false,
      message: "Site settings contain unsupported fields.",
    };
  }

  const homepageSlug =
    input.homepageSlug === undefined ? "hero" : input.homepageSlug;

  if (
    typeof homepageSlug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(homepageSlug)
  ) {
    return {
      success: false,
      message:
        "homepageSlug must contain lowercase letters, numbers, and single hyphens only.",
    };
  }

  const faviconResult = validateFaviconUrl(input.faviconUrl);

  if (!faviconResult.success || faviconResult.data === undefined) {
    return {
      success: false,
      message: faviconResult.message ?? "Invalid favicon URL.",
    };
  }

  const navigation = input.navigation;
  const footer = input.footer;
  const contactWidget = input.contactWidget;

  if (
    !isRecord(navigation) ||
    !hasOnlyAllowedFields(
      navigation,
      new Set(["brandName", "tagline", "logoUrl", "visible", "items"]),
    )
  ) {
    return {
      success: false,
      message: "navigation settings are invalid.",
    };
  }

  if (
    !isRecord(footer) ||
    !hasOnlyAllowedFields(
      footer,
      new Set([
        "visible",
        "description",
        "copyrightText",
        "columns",
        "socialLinks",
        "contactWidget",
      ]),
    )
  ) {
    return {
      success: false,
      message: "footer settings are invalid.",
    };
  }

  if (contactWidget !== undefined) {
    const contactWidgetResult = validateContactWidget(contactWidget);

    if (!contactWidgetResult.success || !contactWidgetResult.data) {
      return {
        success: false,
        message:
          contactWidgetResult.message ?? "Invalid contact widget settings.",
      };
    }
  }

  const brandError = validateNonEmptyString(
    navigation.brandName,
    "navigation.brandName",
    100,
  );

  if (brandError) {
    return { success: false, message: brandError };
  }

  const tagline =
    navigation.tagline === undefined
      ? "Simplifying Technology"
      : navigation.tagline;

  if (typeof tagline !== "string" || tagline.trim().length > 120) {
    return {
      success: false,
      message: "navigation.tagline must be a string of at most 120 characters.",
    };
  }

  if (
    typeof navigation.logoUrl !== "string" ||
    navigation.logoUrl.length > 2048
  ) {
    return {
      success: false,
      message: "navigation.logoUrl must be a string of at most 2048 characters.",
    };
  }

  if (typeof navigation.visible !== "boolean") {
    return {
      success: false,
      message: "navigation.visible must be a boolean.",
    };
  }

  if (typeof footer.visible !== "boolean") {
    return {
      success: false,
      message: "footer.visible must be a boolean.",
    };
  }

  if (
    typeof footer.description !== "string" ||
    footer.description.length > 1000
  ) {
    return {
      success: false,
      message: "footer.description must be at most 1000 characters.",
    };
  }

  if (
    typeof footer.copyrightText !== "string" ||
    footer.copyrightText.trim().length === 0 ||
    footer.copyrightText.length > 200
  ) {
    return {
      success: false,
      message: "footer.copyrightText must be non-empty and at most 200 characters.",
    };
  }

  const navigationLinks = validateSiteLinks(
    navigation.items,
    "navigation.items",
    50,
  );

  if (!navigationLinks.success || !navigationLinks.data) {
    return {
      success: false,
      message: navigationLinks.message ?? "Invalid navigation items.",
    };
  }

  const socialLinks = validateSiteLinks(
    footer.socialLinks,
    "footer.socialLinks",
    20,
  );

  if (!socialLinks.success || !socialLinks.data) {
    return {
      success: false,
      message: socialLinks.message ?? "Invalid footer social links.",
    };
  }

  const columns = validateFooterColumns(footer.columns);

  if (!columns.success || !columns.data) {
    return {
      success: false,
      message: columns.message ?? "Invalid footer columns.",
    };
  }

  return {
    success: true,
    data: {
      homepageSlug,
      faviconUrl: faviconResult.data,
      navigation: {
        brandName: (navigation.brandName as string).trim(),
        tagline: tagline.trim(),
        logoUrl: (navigation.logoUrl as string).trim(),
        visible: navigation.visible,
        items: navigationLinks.data,
      },
      footer: {
        visible: footer.visible,
        description: footer.description,
        copyrightText: footer.copyrightText,
        columns: columns.data,
        socialLinks: socialLinks.data,
      },
      contactWidget:
        contactWidget === undefined
          ? {
              enabled: true,
              title: "Contact us",
              style: "expand",
              scope: "all",
              position: "bottom-right",
              items: [],
            }
          : (
              validateContactWidget(contactWidget) as {
                success: true;
                data: ContactWidgetSettings;
              }
            ).data,
    },
  };
}
