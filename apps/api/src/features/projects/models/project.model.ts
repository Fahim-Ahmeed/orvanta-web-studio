
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const projectSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 180,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    client: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    thumbnailUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },

    projectUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: "",
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },

    displayOrder: {
      type: Number,
      min: 0,
      default: 0,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export type ProjectDocument =
  InferSchemaType<typeof projectSchema>;

export const Project =
  mongoose.models.Project ||
  mongoose.model("Project", projectSchema);
