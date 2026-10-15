
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const workProcessSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },

    displayOrder: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: (value: number) =>
          Number.isSafeInteger(value),
        message:
          "displayOrder must be a non-negative integer.",
      },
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

workProcessSchema.index({
  status: 1,
  displayOrder: 1,
});

export type WorkProcessDocument =
  InferSchemaType<typeof workProcessSchema>;

export const WorkProcess =
  mongoose.models.WorkProcess ||
  mongoose.model("WorkProcess", workProcessSchema);
