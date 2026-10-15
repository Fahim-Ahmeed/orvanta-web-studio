
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const aboutSchema = new Schema(
  {
    singletonKey: {
      type: String,
      required: true,
      default: "company-profile",
      unique: true,
      immutable: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    tagline: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },

    introduction: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },

    mission: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    vision: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    values: {
      type: [String],
      default: [],
      validate: {
        validator: (items: string[]) =>
          items.length <= 20 &&
          items.every(
            (item) =>
              typeof item === "string" &&
              item.trim().length > 0 &&
              item.trim().length <= 200,
          ),
        message:
          "Values must contain at most 20 non-empty items, each up to 200 characters.",
      },
    },

    logoAssetId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 255,
    },

    coverImageAssetId: {
      type: String,
      trim: true,
      default: "",
      maxlength: 255,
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

export type AboutDocument =
  InferSchemaType<typeof aboutSchema>;

export const About =
  mongoose.models.About ||
  mongoose.model("About", aboutSchema);
