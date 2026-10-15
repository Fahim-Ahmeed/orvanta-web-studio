
import mongoose, { Schema, type InferSchemaType } from "mongoose";

const testimonialSchema = new Schema(
  {
    reviewerName: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },
    roleCompany: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 3000,
    },
    mediaAssetId: {
      type: Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    displayOrder: {
      type: Number,
      min: 0,
      default: 0,
      required: true,
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

testimonialSchema.index({ status: 1, displayOrder: 1, createdAt: -1 });

export type TestimonialDocument =
  InferSchemaType<typeof testimonialSchema>;

export const Testimonial =
  mongoose.models.Testimonial ||
  mongoose.model("Testimonial", testimonialSchema);
