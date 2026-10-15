
import { Schema, model, models } from "mongoose";

import {
  PAGE_STATUSES,
  type PageStatus,
} from "../validators/page.validator";
import { SECTION_TYPES } from "../registry/section-registry";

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
  version: number;
  publishedAt: Date;
};

export type PageDocument = {
  title: string;
  slug: string;
  status: PageStatus;
  draftSections: PageSectionDocument[];
  publishedSnapshot: PublishedPageSnapshot | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

const Page = models.Page ?? model("Page", pageSchema);

export default Page;
