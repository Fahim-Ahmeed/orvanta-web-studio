
import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const contactInquirySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    phoneNumber: {
      type: String,
      trim: true,
      maxlength: 25,
      default: "",
    },
    company: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    service: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: ["new", "in_progress", "replied", "closed"],
      required: true,
      default: "new",
    },
    replyHistory: {
      type: [
        {
          subject: {
            type: String,
            required: true,
            maxlength: 200,
          },
          message: {
            type: String,
            required: true,
            maxlength: 5000,
          },
          sentAt: {
            type: Date,
            required: true,
            default: Date.now,
          },
          providerEmailId: {
            type: String,
            default: "",
          },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

contactInquirySchema.index({ status: 1, createdAt: -1 });
contactInquirySchema.index({ email: 1, createdAt: -1 });

export type ContactInquiryDocument =
  InferSchemaType<typeof contactInquirySchema>;

export const ContactInquiry =
  mongoose.models.ContactInquiry ||
  mongoose.model("ContactInquiry", contactInquirySchema);
