
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const experienceSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    organisation: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      default: null,
    },

    isCurrent: {
      type: Boolean,
      default: false,
      required: true,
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

export type ExperienceDocument =
  InferSchemaType<typeof experienceSchema>;

export const Experience =
  mongoose.models.Experience ||
  mongoose.model("Experience", experienceSchema);
