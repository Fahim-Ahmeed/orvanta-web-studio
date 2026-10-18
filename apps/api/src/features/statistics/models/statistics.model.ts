
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const statisticsSchema = new Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: (value: number) => Number.isSafeInteger(value),
        message: "value must be a non-negative safe integer.",
      },
    },
      prefix: {
      type: String,
      enum: ["", "\u09F3", "$", "\u20AC"],
      default: "",
    },
    suffix: {
      type: String,
      enum: ["", "+", "%", "x"],
      default: "",
    },
    displayOrder: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
      validate: {
        validator: (value: number) => Number.isSafeInteger(value),
        message: "displayOrder must be a non-negative integer.",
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

statisticsSchema.index({
  status: 1,
  displayOrder: 1,
});

export type StatisticsDocument =
  InferSchemaType<typeof statisticsSchema>;

export const Statistics =
  mongoose.models.Statistics ||
  mongoose.model("Statistics", statisticsSchema);
