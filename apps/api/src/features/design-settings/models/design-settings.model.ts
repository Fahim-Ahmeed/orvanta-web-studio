
import { Schema, model, models } from "mongoose";

const typographySchema = new Schema(
  {
    bodyFont: {
      type: String,
      enum: ["geist", "inter", "system"],
      required: true,
      default: "geist",
    },
    headingFont: {
      type: String,
      enum: ["geist", "inter", "system"],
      required: true,
      default: "geist",
    },
    baseFontSize: {
      type: Number,
      required: true,
      min: 12,
      max: 20,
      default: 16,
    },
    headingScale: {
      type: Number,
      required: true,
      min: 1.1,
      max: 1.5,
      default: 1.25,
    },
    lineHeight: {
      type: Number,
      required: true,
      min: 1.2,
      max: 2,
      default: 1.6,
    },
  },
  { _id: false },
);

const colorsSchema = new Schema(
  {
    primary: { type: String, required: true, default: "#4F46E5" },
    secondary: { type: String, required: true, default: "#64748B" },
    accent: { type: String, required: true, default: "#06B6D4" },
    background: { type: String, required: true, default: "#FFFFFF" },
    surface: { type: String, required: true, default: "#F8FAFC" },
    foreground: { type: String, required: true, default: "#0F172A" },
    muted: { type: String, required: true, default: "#64748B" },
    border: { type: String, required: true, default: "#E2E8F0" },
  },
  { _id: false },
);

const spacingSchema = new Schema(
  {
    sectionY: {
      type: Number,
      required: true,
      min: 0,
      max: 160,
      default: 80,
    },
    sectionGap: {
      type: Number,
      required: true,
      min: 0,
      max: 160,
      default: 64,
    },
    contentGap: {
      type: Number,
      required: true,
      min: 0,
      max: 96,
      default: 24,
    },
    containerMaxWidth: {
      type: Number,
      required: true,
      min: 800,
      max: 1800,
      default: 1200,
    },
  },
  { _id: false },
);

const designTokensSchema = new Schema(
  {
    typography: {
      type: typographySchema,
      required: true,
      default: () => ({}),
    },
    colors: {
      type: colorsSchema,
      required: true,
      default: () => ({}),
    },
    spacing: {
      type: spacingSchema,
      required: true,
      default: () => ({}),
    },
  },
  { _id: false },
);

const publishedSnapshotSchema = new Schema(
  {
    settings: {
      type: designTokensSchema,
      required: true,
    },
    version: {
      type: Number,
      required: true,
      min: 1,
    },
    publishedAt: {
      type: Date,
      required: true,
    },
  },
  { _id: false },
);

const designSettingsSchema = new Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      default: "global-design-system",
      unique: true,
      immutable: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      required: true,
      default: "draft",
    },
    draftSettings: {
      type: designTokensSchema,
      required: true,
      default: () => ({}),
    },
    publishedSnapshot: {
      type: publishedSnapshotSchema,
      default: null,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export interface DesignTokens {
  typography: {
    bodyFont: "geist" | "inter" | "system";
    headingFont: "geist" | "inter" | "system";
    baseFontSize: number;
    headingScale: number;
    lineHeight: number;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    foreground: string;
    muted: string;
    border: string;
  };
  spacing: {
    sectionY: number;
    sectionGap: number;
    contentGap: number;
    containerMaxWidth: number;
  };
}

export interface PublishedDesignSnapshot {
  settings: DesignTokens;
  version: number;
  publishedAt: Date;
}

const DesignSettings =
  models.DesignSettings ??
  model("DesignSettings", designSettingsSchema);

export default DesignSettings;
