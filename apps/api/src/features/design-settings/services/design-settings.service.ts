
import mongoose from "mongoose";
import { pageService, PageServiceError } from "../../pages/services/page.service";
import DesignSettings, {
  type DesignTokens,
  type SiteSettings,
} from "../models/design-settings.model";
import {
  validateDesignSettingsInput,
  validateSiteSettingsInput,
} from "../validators/design-settings.validator";

const SINGLETON_KEY = "global-design-system";

const DEFAULT_SETTINGS: DesignTokens = {
  typography: {
    bodyFont: "geist",
    headingFont: "geist",
    baseFontSize: 16,
    headingScale: 1.25,
    lineHeight: 1.6,
  },
  colors: {
    primary: "#4F46E5",
    secondary: "#64748B",
    accent: "#06B6D4",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    foreground: "#0F172A",
    muted: "#64748B",
    border: "#E2E8F0",
  },
  spacing: {
    sectionY: 80,
    sectionGap: 64,
    contentGap: 24,
    containerMaxWidth: 1200,
  },
};

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  homepageSlug: "hero",
  faviconUrl: "",
  navigation: {
    brandName: "Orvanta",
    logoUrl: "",
    visible: true,
    items: [],
  },

  footer: {
    visible: true,
    description: "",
    copyrightText: "© {year} Orvanta. All rights reserved.",
    columns: [],
    socialLinks: [],
  },

  contactWidget: {
    enabled: true,
    title: "Contact us",
    style: "expand",
    scope: "all",
    position: "bottom-right",

    items: [
      {
        id: "whatsapp",
        type: "whatsapp",
        label: "WhatsApp",
        target: "",
        visible: true,
        displayOrder: 0,
      },
      {
        id: "phone",
        type: "phone",
        label: "Call us",
        target: "",
        visible: true,
        displayOrder: 1,
      },
      {
        id: "email",
        type: "email",
        label: "Email",
        target: "",
        visible: true,
        displayOrder: 2,
      },
      {
        id: "messenger",
        type: "messenger",
        label: "Messenger",
        target: "",
        visible: true,
        displayOrder: 3,
      },
      {
        id: "custom",
        type: "custom",
        label: "Contact",
        target: "",
        visible: true,
        displayOrder: 4,
      },
    ],
  },
};

export class DesignSettingsServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "DesignSettingsServiceError";
  }
}

function validateOrThrow(input: unknown): DesignTokens {
  const result = validateDesignSettingsInput(input);

  if (!result.success || !result.data) {
    throw new DesignSettingsServiceError(
      result.message ?? "Invalid design settings.",
      400,
    );
  }

  return result.data;
}

function normalizeDatabaseError(error: unknown): never {
  if (
    error instanceof mongoose.Error.ValidationError ||
    error instanceof mongoose.Error.CastError
  ) {
    throw new DesignSettingsServiceError(
      "Invalid design settings.",
      400,
    );
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    throw new DesignSettingsServiceError(
      "Global design settings already exist.",
      409,
    );
  }

  throw error;
}

export class DesignSettingsService {
  async getAdminSettings() {
    let settings = await DesignSettings.findOne({
      singletonKey: SINGLETON_KEY,
    }).exec();

    if (!settings) {
      try {
        settings = await DesignSettings.create({
          singletonKey: SINGLETON_KEY,
          status: "draft",
          draftSettings: DEFAULT_SETTINGS,
          draftSiteSettings: DEFAULT_SITE_SETTINGS,
          publishedSnapshot: null,
          publishedAt: null,
        });
      } catch (error) {
        // Another request may have initialized the singleton concurrently.
        if (
          typeof error === "object" &&
          error !== null &&
          "code" in error &&
          error.code === 11000
        ) {
          settings = await DesignSettings.findOne({
            singletonKey: SINGLETON_KEY,
          }).exec();
        } else {
          normalizeDatabaseError(error);
        }
      }
    }

    if (!settings) {
      throw new DesignSettingsServiceError(
        "Could not initialize design settings.",
        500,
      );
    }

    return settings;
  }
private async validatePublishedHomepageSlug(slug: string): Promise<void> {
  try {
    await pageService.getPublishedBySlug(slug);
  } catch (error) {
    if (error instanceof PageServiceError && error.statusCode === 404) {
      throw new DesignSettingsServiceError(
        `Homepage slug "${slug}" must belong to a published page.`,
        400,
      );
    }

    throw error;
  }
}
  async updateDraft(input: unknown) {
    const record =
      typeof input === "object" &&
      input !== null &&
      !Array.isArray(input)
        ? (input as Record<string, unknown>)
        : null;

    let tokenInput: unknown = input;
    let siteSettingsInput: unknown;
    let hasSiteSettings = false;

    if (record && Object.prototype.hasOwnProperty.call(record, "settings")) {
      if (
        !Object.keys(record).every(
          (key) => key === "settings" || key === "siteSettings",
        )
      ) {
        throw new DesignSettingsServiceError(
          "Only settings and siteSettings are allowed.",
          400,
        );
      }

      tokenInput = record.settings;
      hasSiteSettings = Object.prototype.hasOwnProperty.call(
        record,
        "siteSettings",
      );
      siteSettingsInput = record.siteSettings;
    } else if (
      record &&
      Object.prototype.hasOwnProperty.call(record, "siteSettings")
    ) {
      const { siteSettings, ...tokens } = record;
      tokenInput = tokens;
      siteSettingsInput = siteSettings;
      hasSiteSettings = true;
    }

    const validatedTokens = validateOrThrow(tokenInput);
    let validatedSiteSettings: SiteSettings | undefined;

    if (hasSiteSettings) {
  const result = validateSiteSettingsInput(siteSettingsInput);

  if (!result.success || !result.data) {
    throw new DesignSettingsServiceError(
      result.message ?? "Invalid site settings.",
      400,
    );
  }

  await this.validatePublishedHomepageSlug(
    result.data.homepageSlug,
  );

  validatedSiteSettings = result.data;
}

    const current = await this.getAdminSettings();

    current.draftSettings = validatedTokens;

    if (validatedSiteSettings) {
      current.draftSiteSettings = validatedSiteSettings;
    }

    await current.save();

    return current;
  }

  async publish() {
    const current = await this.getAdminSettings();

   const validated = validateOrThrow(
  current.draftSettings.toObject(),
);

    const publishedAt = new Date();
    const nextVersion =
      (current.publishedSnapshot?.version ?? 0) + 1;

    const siteSettingsInput =
      current.draftSiteSettings?.toObject?.() ??
      DEFAULT_SITE_SETTINGS;
    const validatedSiteSettingsResult =
      validateSiteSettingsInput(siteSettingsInput);

    if (
      !validatedSiteSettingsResult.success ||
      !validatedSiteSettingsResult.data
    ) {
      throw new DesignSettingsServiceError(
        validatedSiteSettingsResult.message ??
          "Invalid draft site settings.",
        400,
      );
    }
await this.validatePublishedHomepageSlug(
  validatedSiteSettingsResult.data.homepageSlug,
);
    current.status = "published";
    current.publishedSnapshot = {
      settings: validated,
      siteSettings: validatedSiteSettingsResult.data,
      version: nextVersion,
      publishedAt,
    };
    current.publishedAt = publishedAt;

    try {
      await current.save();
      return current;
    } catch (error) {
      normalizeDatabaseError(error);
    }
  }

  async unpublish() {
    const current = await this.getAdminSettings();

    current.status = "draft";

    try {
      await current.save();
      return current;
    } catch (error) {
      normalizeDatabaseError(error);
    }
  }

  async getPublishedSettings() {
    const settings = await DesignSettings.findOne({
      singletonKey: SINGLETON_KEY,
      status: "published",
      publishedSnapshot: { $ne: null },
    })
      .select("publishedSnapshot")
      .lean()
      .exec();

    if (!settings?.publishedSnapshot) {
      throw new DesignSettingsServiceError(
        "Published design settings not found.",
        404,
      );
    }

    return settings.publishedSnapshot;
  }
}

export const designSettingsService =
  new DesignSettingsService();
