
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const mediaSchema = new Schema(
  {
    assetId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
    },
    secureUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
    },
    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      required: true,
    },
    format: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 20,
    },
    bytes: {
      type: Number,
      required: true,
      min: 0,
    },
    width: {
      type: Number,
      default: null,
      min: 0,
    },
    height: {
      type: Number,
      default: null,
      min: 0,
    },
    folder: {
      type: String,
      required: true,
      trim: true,
      default: "",
      maxlength: 255,
    },
    originalFilename: {
      type: String,
      trim: true,
      default: "",
      maxlength: 255,
    },
    displayName: {
      type: String,
      trim: true,
      default: "",
      maxlength: 150,
    },
    altText: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    tags: {
      type: [String],
      default: [],
    },

    // Actual Cloudinary upload date.
    uploadedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

mediaSchema.index(
  { resourceType: 1, publicId: 1 },
  { unique: true },
);

mediaSchema.index({ folder: 1, uploadedAt: -1 });
mediaSchema.index({ resourceType: 1, uploadedAt: -1 });
mediaSchema.index({ uploadedAt: -1 });

export type MediaDocument =
  InferSchemaType<typeof mediaSchema>;

export const Media =
  mongoose.models.Media ||
  mongoose.model("Media", mediaSchema);
