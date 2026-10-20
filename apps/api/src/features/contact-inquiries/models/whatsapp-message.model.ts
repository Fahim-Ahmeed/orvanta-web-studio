import mongoose, {
  Schema,
  type InferSchemaType,
} from "mongoose";

const whatsappMessageSchema = new Schema(
  {
    inquiryId: {
      type: Schema.Types.ObjectId,
      ref: "ContactInquiry",
      required: true,
      index: true,
    },
    recipientPhoneNumber: {
      type: String,
      required: true,
      trim: true,
      maxlength: 25,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 4096,
    },
    direction: {
      type: String,
      enum: ["outbound", "inbound"],
      required: true,
      default: "outbound",
    },
    status: {
      type: String,
      enum: [
        "pending",
        "sent",
        "delivered",
        "read",
        "failed",
        "received",
      ],
      required: true,
      default: "pending",
    },
    providerMessageId: {
      type: String,
      trim: true,
      default: "",
    },
    errorCode: {
      type: String,
      trim: true,
      default: "",
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    sentAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    readAt: {
      type: Date,
      default: null,
    },
    providerTimestamp: {
  type: Date,
  default: null,
},
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

whatsappMessageSchema.index({
  inquiryId: 1,
  createdAt: -1,
});

whatsappMessageSchema.index(
  { providerMessageId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      providerMessageId: { $type: "string", $gt: "" },
    },
  },
);

export type WhatsAppMessageDocument =
  InferSchemaType<typeof whatsappMessageSchema>;

export const WhatsAppMessage =
  mongoose.models.WhatsAppMessage ||
  mongoose.model("WhatsAppMessage", whatsappMessageSchema);
