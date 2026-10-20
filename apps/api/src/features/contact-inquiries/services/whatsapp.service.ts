import mongoose from "mongoose";
import { env } from "../../../config/env";
import { ContactInquiry } from "../models/contact-inquiry.model";
import { WhatsAppMessage } from "../models/whatsapp-message.model";

export class WhatsAppServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "WhatsAppServiceError";
  }
}

interface WhatsAppProviderResponse {
  messages?: Array<{ id?: string }>;
  error?: {
    code?: number;
    message?: string;
  };
}

export async function sendWhatsAppMessage(
  inquiryId: string,
  rawMessage: string,
) {
  if (!env.WHATSAPP_CLOUD_API_ENABLED) {
    throw new WhatsAppServiceError(
      "WhatsApp messaging is currently disabled.",
      503,
    );
  }

  if (!mongoose.isValidObjectId(inquiryId)) {
    throw new WhatsAppServiceError("Invalid inquiry ID.", 400);
  }

  const message = rawMessage.trim();

  if (!message || message.length > 4096) {
    throw new WhatsAppServiceError(
      "Message must contain 1 to 4096 characters.",
      400,
    );
  }

  const inquiry = await ContactInquiry.findById(inquiryId).lean();

  if (!inquiry) {
    throw new WhatsAppServiceError(
      "Contact inquiry not found.",
      404,
    );
  }

  const phoneNumber = inquiry.phoneNumber?.replace(/\D/g, "") ?? "";

  if (!/^[1-9]\d{7,14}$/.test(phoneNumber)) {
    throw new WhatsAppServiceError(
      "This inquiry does not have a valid international phone number.",
      400,
    );
  }

  const history = await WhatsAppMessage.create({
    inquiryId: inquiry._id,
    recipientPhoneNumber: phoneNumber,
    message,
    direction: "outbound",
    status: "pending",
  });

  try {
    const endpoint =
      `https://graph.facebook.com/` +
      `${env.WHATSAPP_GRAPH_API_VERSION}/` +
      `${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phoneNumber,
        type: "text",
        text: {
          preview_url: false,
          body: message,
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    const result = (await response.json().catch(() => ({}))) as
      WhatsAppProviderResponse;

    const providerMessageId = result.messages?.[0]?.id;

    if (!response.ok || !providerMessageId) {
      const errorCode =
        result.error?.code !== undefined
          ? String(result.error.code)
          : `HTTP_${response.status}`;

      history.status = "failed";
      history.errorCode = errorCode;
      history.errorMessage =
        result.error?.message?.slice(0, 500) ||
        "WhatsApp provider rejected the message.";

      await history.save();

      throw new WhatsAppServiceError(
        "WhatsApp provider could not accept the message. Check the server logs and Meta dashboard.",
        502,
      );
    }

    history.status = "sent";
    history.providerMessageId = providerMessageId;
    history.sentAt = new Date();

    await history.save();

    return {
      message: history.toObject(),
    };
  } catch (error) {
    if (error instanceof WhatsAppServiceError) {
      throw error;
    }

    history.status = "failed";
    history.errorCode = "PROVIDER_REQUEST_FAILED";
    history.errorMessage =
      "The provider request failed or timed out. Delivery status is unknown.";

    await history.save().catch(() => undefined);

    throw new WhatsAppServiceError(
      "WhatsApp request failed or timed out. Check message history before retrying.",
      502,
    );
  }
}
