
import mongoose, { Schema, type InferSchemaType } from "mongoose";

const serviceSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 1,
      maxlength: 160,
      unique: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 5000,
    },
    icon: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    mediaAssetId: {
      type: Schema.Types.ObjectId,
      ref: "Media",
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

export type ServiceDocument = InferSchemaType<typeof serviceSchema>;

export const Service =
  mongoose.models.Service || mongoose.model("Service", serviceSchema);
