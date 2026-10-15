import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";
const skillSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
category: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
level: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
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
export type SkillDocument =
  InferSchemaType<typeof skillSchema>;
export const Skill =
  mongoose.models.Skill ||
  mongoose.model("Skill", skillSchema);