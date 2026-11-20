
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

const siteLinkSchema = new Schema(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    icon: { type: String, trim: true, maxlength: 40, default: "" },
    iconUrl: {
  type: String,
  trim: true,
  maxlength: 2048,
  default: "",
},
    type: {
      type: String,
      enum: ["section", "page", "external"],
      required: true,
    },
    target: { type: String, required: true, trim: true, maxlength: 2048 },
    pageSlug: {
  type: String,
  trim: true,
  lowercase: true,
  match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
},
    visible: { type: Boolean, required: true, default: true },
    displayOrder: { type: Number, required: true, min: 0, default: 0 },
    openInNewTab: { type: Boolean, required: true, default: false },
  },
  { _id: false },
);

const footerColumnSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 80 },
    links: { type: [siteLinkSchema], required: true, default: [] },
    displayOrder: { type: Number, required: true, min: 0, default: 0 },
    visible: { type: Boolean, required: true, default: true },
  },
  { _id: false },
);
const contactWidgetItemSchema = new Schema(
  {
    id: { type: String, required: true, trim: true, maxlength: 100 },
    type: {
      type: String,
      enum: ["whatsapp", "phone", "email", "messenger", "custom"],
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
   target: {
    type: String,
    required: false,
    trim: true,
    maxlength: 2048,
    default: "",
  },
    visible: { type: Boolean, required: true, default: true },
    displayOrder: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 0,
    },
  },
  { _id: false },
);

const contactWidgetSchema = new Schema(
  {
    enabled: { type: Boolean, required: true, default: true },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: "Contact us",
    },
    style: {
      type: String,
      enum: ["expand"],
      required: true,
      default: "expand",
    },
    scope: {
      type: String,
      enum: ["all"],
      required: true,
      default: "all",
    },
    position: {
      type: String,
      enum: ["bottom-right", "bottom-left"],
      required: true,
      default: "bottom-right",
    },
    items: {
      type: [contactWidgetItemSchema],
      required: true,
      default: [],
    },
  },
  { _id: false },
);
const siteSettingsSchema = new Schema(
  {
      homepageSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      default: "hero",
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },    
    faviconUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },
    navigation: {
    brandName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
    default: "Orvanta",
  },
  tagline: {
    type: String,
    trim: true,
    maxlength: 120,
    default: "Simplifying Technology",
  },
  logoUrl: { type: String, default: "", maxlength: 2048 },
      visible: { type: Boolean, required: true, default: true },
      items: { type: [siteLinkSchema], required: true, default: [] },
    },
    contactWidget: {
      type: contactWidgetSchema,
      required: true,
      default: () => ({}),
    },
    footer: {
      visible: { type: Boolean, required: true, default: true },
      description: { type: String, default: "", maxlength: 1000 },
      copyrightText: {
        type: String,
        required: true,
        default: "© {year} Orvanta. All rights reserved.",
        maxlength: 200,
      },
      columns: { type: [footerColumnSchema], required: true, default: [] },
      socialLinks: { type: [siteLinkSchema], required: true, default: [] },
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
    siteSettings: {
      type: siteSettingsSchema,
      default: undefined,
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
    draftSiteSettings: {
      type: siteSettingsSchema,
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

export type SiteLinkType = "section" | "page" | "external";

export interface SiteLink {
  id: string;
  icon?: string;
  iconUrl?: string;
  label: string;
  type: SiteLinkType;
  target: string;
  pageSlug?: string;
  visible: boolean;
  displayOrder: number;
  openInNewTab: boolean;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: SiteLink[];
  displayOrder: number;
  visible: boolean;
}

export type ContactChannel =
  | "whatsapp"
  | "phone"
  | "email"
  | "messenger"
  | "custom";

export interface ContactWidgetItem {
  id: string;
  type: ContactChannel;
  label: string;
  target: string;
  visible: boolean;
  displayOrder: number;
}

export interface ContactWidgetSettings {
  enabled: boolean;
  title: string;
  style: "expand";
  scope: "all";
  position: "bottom-right" | "bottom-left";
  items: ContactWidgetItem[];
}

export interface SiteSettings {
  navigation: {
    brandName: string;
    tagline?: string;
    logoUrl: string;
    visible: boolean;
    items: SiteLink[];
  };
  homepageSlug: string;
  footer: {
    visible: boolean;
    description: string;
    copyrightText: string;
    columns: FooterColumn[];
    socialLinks: SiteLink[];
  };
  faviconUrl: string;
  contactWidget: ContactWidgetSettings;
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
