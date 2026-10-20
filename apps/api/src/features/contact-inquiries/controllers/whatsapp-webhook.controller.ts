
import crypto from "node:crypto";
import type { Request, Response } from "express";
import { env } from "../../../config/env";
import { ContactInquiry } from "../models/contact-inquiry.model";
import { WhatsAppMessage } from "../models/whatsapp-message.model";

type WebhookMessage = {
  from?: string;
  id?: string;
  type?: string;
  text?: { body?: string };
  timestamp?: string;
};

type WebhookStatus = {
  id?: string;
  status?: string;
  timestamp?: string;
  errors?: Array<{
    code?: number;
    title?: string;
    message?: string;
  }>;
};

type WebhookPayload = {
  object?: string;
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: WebhookMessage[];
        statuses?: WebhookStatus[];
      };
    }>;
  }>;
};

function isWebhookEnabled(): boolean {
  return Boolean(
    env.WHATSAPP_CLOUD_API_ENABLED &&
      env.WHATSAPP_WEBHOOK_VERIFY_TOKEN &&
      env.WHATSAPP_APP_SECRET
  );
}

export function verifyWhatsAppWebhookController(
  req: Request,
  res: Response
): void {
  if (!isWebhookEnabled()) {
    res.status(503).send("WhatsApp webhook is disabled.");
    return;
  }

  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    typeof token === "string" &&
    typeof challenge === "string" &&
    token === env.WHATSAPP_WEBHOOK_VERIFY_TOKEN
  ) {
    res.status(200).type("text/plain").send(challenge);
    return;
  }

  res.status(403).send("Webhook verification failed.");
}

function hasValidSignature(req: Request): boolean {
  const signature = req.get("x-hub-signature-256");
  const rawBody = req.body;

  if (
    !signature ||
    !Buffer.isBuffer(rawBody) ||
    !env.WHATSAPP_APP_SECRET
  ) {
    return false;
  }

  const match = /^sha256=([a-f0-9]{64})$/i.exec(signature);

  if (!match) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", env.WHATSAPP_APP_SECRET)
    .update(rawBody)
    .digest();

  const received = Buffer.from(match[1], "hex");

  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}

function parseProviderTimestamp(value?: string): Date | null {
  if (!value || !/^\d+$/.test(value)) {
    return null;
  }

  const milliseconds = Number(value) * 1000;

  if (!Number.isSafeInteger(milliseconds)) {
    return null;
  }

  const date = new Date(milliseconds);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function processIncomingMessage(
  message: WebhookMessage
): Promise<void> {
  if (!message.from || !message.id) {
    return;
  }

  const senderPhone = message.from.replace(/\D/g, "");

  if (!/^[1-9]\d{7,14}$/.test(senderPhone)) {
    return;
  }

  // Match digits even if an older stored number contains separators.
  const phonePattern = new RegExp(
    `^\\+?${senderPhone.split("").join("\\D*")}$`
  );

  const inquiry = await ContactInquiry.findOne({
    phoneNumber: { $regex: phonePattern },
  })
    .sort({ createdAt: -1 })
    .select("_id")
    .lean();

  if (!inquiry) {
    return;
  }

  const body =
    message.type === "text" && typeof message.text?.body === "string"
      ? message.text.body.trim()
      : `[Unsupported WhatsApp message type: ${message.type || "unknown"}]`;

  if (!body) {
    return;
  }

  try {
    await WhatsAppMessage.create({
      inquiryId: inquiry._id,
      recipientPhoneNumber: senderPhone,
      message: body.slice(0, 4096),
      direction: "inbound",
      status: "received",
      providerMessageId: message.id,
      providerTimestamp: parseProviderTimestamp(message.timestamp),
    });
  } catch (error) {
    // A repeated provider message ID must not create another message.
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return;
    }

    throw error;
  }
}

async function processMessageStatus(
  status: WebhookStatus
): Promise<void> {
  if (
    !status.id ||
    !["sent", "delivered", "read", "failed"].includes(status.status || "")
  ) {
    return;
  }

  const nextStatus = status.status;
  const eventDate = parseProviderTimestamp(status.timestamp);
  const update: Record<string, unknown> = { status: nextStatus };

  if (eventDate && nextStatus === "sent") {
    update.sentAt = eventDate;
  }

  if (eventDate && nextStatus === "delivered") {
    update.deliveredAt = eventDate;
  }

  if (eventDate && nextStatus === "read") {
    update.readAt = eventDate;
  }

  if (nextStatus === "failed") {
    const providerError = status.errors?.[0];

    update.errorCode =
      providerError?.code !== undefined
        ? String(providerError.code)
        : "WHATSAPP_DELIVERY_FAILED";

    update.errorMessage = (
      providerError?.title ||
      providerError?.message ||
      "WhatsApp delivery failed."
    ).slice(0, 500);
  }

  // Only permit forward transitions. Late events cannot roll status back.
  const allowedPreviousStatuses: Record<string, string[]> = {
    sent: ["pending", "sent"],
    delivered: ["pending", "sent", "delivered"],
    read: ["pending", "sent", "delivered", "read"],
    failed: ["pending", "sent", "failed"],
  };

  await WhatsAppMessage.updateOne(
    {
      providerMessageId: status.id,
      status: { $in: allowedPreviousStatuses[nextStatus!] },
    },
    { $set: update }
  );
}

export async function receiveWhatsAppWebhookController(
  req: Request,
  res: Response
): Promise<void> {
  if (!isWebhookEnabled()) {
    res.status(503).json({ success: false });
    return;
  }

  if (!hasValidSignature(req)) {
    res.status(401).json({ success: false });
    return;
  }

  let payload: WebhookPayload;

  try {
    payload = JSON.parse(
      (req.body as Buffer).toString("utf8")
    ) as WebhookPayload;
  } catch {
    res.status(400).json({ success: false });
    return;
  }

  if (payload.object !== "whatsapp_business_account") {
    res.status(400).json({ success: false });
    return;
  }

  try {
    for (const entry of payload.entry ?? []) {
      for (const change of entry.changes ?? []) {
        const value = change.value;

        for (const message of value?.messages ?? []) {
          await processIncomingMessage(message);
        }

        for (const status of value?.statuses ?? []) {
          await processMessageStatus(status);
        }
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error(
      "WhatsApp webhook processing failed.",
      error instanceof Error ? error.message : "Unknown error"
    );

    res.status(500).json({ success: false });
  }
}
