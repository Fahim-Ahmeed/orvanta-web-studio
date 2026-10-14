
import mongoose, { Schema } from "mongoose";

const sessionSchema = new Schema(
  {
    admin: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },

    tokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },

    lastActivityAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    userAgent: {
      type: String,
      maxlength: 500,
      default: null,
    },

    ipAddress: {
      type: String,
      maxlength: 100,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const Session =
  mongoose.models.Session ||
  mongoose.model("Session", sessionSchema);
