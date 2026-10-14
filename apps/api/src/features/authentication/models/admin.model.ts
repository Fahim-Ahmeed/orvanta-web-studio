
import mongoose, { Schema, type InferSchemaType } from "mongoose";

const adminSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
    },
    accountKey: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: "primary",
      enum: ["primary"],
    },


    passwordHash: {
      type: String,
      required: true,
      select: false,
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export type AdminDocument = InferSchemaType<typeof adminSchema>;

export const Admin =
  mongoose.models.Admin ||
  mongoose.model("Admin", adminSchema);
