
import { Schema, model, models } from "mongoose";

import {
  PAGE_STATUSES,
  type PageStatus,
} from "../validators/page.validator";
import { SECTION_TYPES } from "../registry/section-registry";

// SEO schema
const pageSeoSchema = new Schema(
  {
    metaTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "",
    },
    metaDescription: {
      type: String,
      trim: true,
      maxlength: 170,
      default: "",
    },
    canonicalUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    ogTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "",
    },
    ogDescription: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    ogImage: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    noIndex: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
    id: false,
  },
);

// Page section schema
const pageSectionSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: SECTION_TYPES,
    },
    enabled: {
      type: Boolean,
      required: true,
      default: true,
    },
    displayOrder: {
      type: Number,
      required: true,
      min: 0,
    },
    variant: {
      type: String,
      required: true,
      trim: true,
    },
    animationPreset: {
      type: String,
      required: true,
      trim: true,
      default: "none",
    },
    settings: {
      type: Schema.Types.Mixed,
      required: true,
      default: {},
    },
  },
  {
    _id: false,
    id: false,
  },
);

// Published page snapshot schema
const publishedSnapshotSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    sections: {
      type: [pageSectionSchema],
      required: true,
      default: [],
    },
    seo: {
      type: pageSeoSchema,
      default: () => ({}),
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
  {
    _id: false,
    id: false,
  },
);

// Main page schema
const pageSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 100,
      match: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    },
    status: {
      type: String,
      required: true,
      enum: PAGE_STATUSES,
      default: "draft",
    },
    draftSections: {
      type: [pageSectionSchema],
      required: true,
      default: [],
    },
    draftSEO: {
      type: pageSeoSchema,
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

// Indexes
pageSchema.index({ slug: 1 }, { unique: true });
pageSchema.index({ status: 1, updatedAt: -1 });
pageSchema.index(
  { "publishedSnapshot.slug": 1 },
  {
    unique: true,
    partialFilterExpression: {
      "publishedSnapshot.slug": { $type: "string" },
    },
  },
);

// TypeScript types
export interface PageSEO {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
}

export type PageSectionDocument = {
  id: string;
  type: (typeof SECTION_TYPES)[number];
  enabled: boolean;
  displayOrder: number;
  variant: string;
  animationPreset: string;
  settings: Record<string, unknown>;
};

export type PublishedPageSnapshot = {
  title: string;
  slug: string;
  sections: PageSectionDocument[];
  seo: PageSEO;
  version: number;
  publishedAt: Date;
};

export type PageDocument = {
  title: string;
  slug: string;
  status: PageStatus;
  draftSections: PageSectionDocument[];
  draftSEO: PageSEO;
  publishedSnapshot: PublishedPageSnapshot | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

const Page = models.Page ?? model("Page", pageSchema);

export default Page;
