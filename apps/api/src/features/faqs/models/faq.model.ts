
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const faqSchema = new Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 300,
    },

    answer: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 3000,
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

faqSchema.index({
  status: 1,
  displayOrder: 1,
});

export type FAQDocument =
  InferSchemaType<typeof faqSchema>;

export const FAQ =
  mongoose.models.FAQ ||
  mongoose.model("FAQ", faqSchema);
