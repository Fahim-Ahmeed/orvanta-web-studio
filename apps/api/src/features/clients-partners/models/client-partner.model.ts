import mongoose, { Schema, type InferSchemaType } from "mongoose";

const clientPartnerSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    type: {
      type: String,
      enum: ["client", "partner"],
      required: true,
      default: "client",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    websiteUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },
    logoAssetId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 255,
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

clientPartnerSchema.index({
  type: 1,
  status: 1,
  displayOrder: 1,
  createdAt: -1,
});

export type ClientPartnerDocument =
  InferSchemaType<typeof clientPartnerSchema>;

export const ClientPartner =
  mongoose.models.ClientPartner ||
  mongoose.model("ClientPartner", clientPartnerSchema);
