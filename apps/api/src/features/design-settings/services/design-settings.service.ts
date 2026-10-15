
import mongoose from "mongoose";

import DesignSettings, {
  type DesignTokens,
} from "../models/design-settings.model";
import { validateDesignSettingsInput } from "../validators/design-settings.validator";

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

  async updateDraft(input: unknown) {
    const validated = validateOrThrow(input);
    const current = await this.getAdminSettings();

    current.draftSettings = validated;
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

    current.status = "published";
    current.publishedSnapshot = {
      settings: validated,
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
