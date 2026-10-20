
import dotenv from "dotenv";

dotenv.config();

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function getPort(): number {
  const port = Number(process.env.PORT ?? "5000");

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port number.");
  }

  return port;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

if (!["development", "production", "test"].includes(nodeEnv)) {
  throw new Error("NODE_ENV must be development, production, or test.");
}

function getValidatedOrigins(
  name: "ADMIN_ORIGINS" | "CUSTOMER_ORIGINS",
): string[] {
  const origins = getRequiredEnv(name)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error(`${name} must contain at least one origin.`);
  }

  for (const origin of origins) {
    let parsed: URL;

    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`${name} contains an invalid URL.`);
    }

    if (
      !["http:", "https:"].includes(parsed.protocol) ||
      parsed.origin !== origin
    ) {
      throw new Error(
        `Each ${name} entry must be an exact HTTP(S) origin without a path.`,
      );
    }

    if (
      nodeEnv === "production" &&
      (parsed.protocol !== "https:" ||
        parsed.hostname === "localhost" ||
        parsed.hostname === "127.0.0.1")
    ) {
      throw new Error(
        `Production ${name} must use HTTPS and a public hostname.`,
      );
    }
  }

  return [...new Set(origins)];
}

function getOptionalEnv(name: string): string {
  return process.env[name]?.trim() ?? "";
}

function getBooleanEnv(name: string, defaultValue: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();

  if (!value) {
    return defaultValue;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new Error(`${name} must be "true" or "false".`);
}

const adminOrigins = getValidatedOrigins("ADMIN_ORIGINS");
const customerOrigins = getValidatedOrigins("CUSTOMER_ORIGINS");

const cookieName = getRequiredEnv("COOKIE_NAME");

if (!/^[a-zA-Z0-9_-]{1,64}$/.test(cookieName)) {
  throw new Error("COOKIE_NAME contains invalid characters.");
}

const whatsappEnabled = getBooleanEnv(
  "WHATSAPP_CLOUD_API_ENABLED",
  false,
);

const whatsappGraphApiVersion = getOptionalEnv(
  "WHATSAPP_GRAPH_API_VERSION",
);

const whatsappPhoneNumberId = getOptionalEnv(
  "WHATSAPP_PHONE_NUMBER_ID",
);

const whatsappBusinessAccountId = getOptionalEnv(
  "WHATSAPP_BUSINESS_ACCOUNT_ID",
);

const whatsappAccessToken = getOptionalEnv("WHATSAPP_ACCESS_TOKEN");
const whatsappAppSecret = getOptionalEnv("WHATSAPP_APP_SECRET");
const whatsappWebhookVerifyToken = getOptionalEnv(
  "WHATSAPP_WEBHOOK_VERIFY_TOKEN",
);

if (whatsappEnabled) {
  const missing: string[] = [];

  if (!whatsappGraphApiVersion) {
    missing.push("WHATSAPP_GRAPH_API_VERSION");
  }

  if (!/^v\d+\.\d+$/.test(whatsappGraphApiVersion)) {
    if (whatsappGraphApiVersion) {
      throw new Error(
        "WHATSAPP_GRAPH_API_VERSION must use a version such as vXX.0.",
      );
    }
  }

  if (!whatsappPhoneNumberId) {
    missing.push("WHATSAPP_PHONE_NUMBER_ID");
  }

  if (!whatsappBusinessAccountId) {
    missing.push("WHATSAPP_BUSINESS_ACCOUNT_ID");
  }

  if (!whatsappAccessToken) {
    missing.push("WHATSAPP_ACCESS_TOKEN");
  }

  if (!whatsappAppSecret) {
    missing.push("WHATSAPP_APP_SECRET");
  }

  if (!whatsappWebhookVerifyToken) {
    missing.push("WHATSAPP_WEBHOOK_VERIFY_TOKEN");
  }

  if (missing.length > 0) {
    throw new Error(
      `WhatsApp is enabled but required configuration is missing: ${missing.join(", ")}`,
    );
  }
}

export const env = {
  PORT: getPort(),
  NODE_ENV: nodeEnv as "development" | "production" | "test",
  MONGODB_URI: getRequiredEnv("MONGODB_URI"),
  CLOUDINARY_CLOUD_NAME: getRequiredEnv("CLOUDINARY_CLOUD_NAME"),
  CLOUDINARY_API_KEY: getRequiredEnv("CLOUDINARY_API_KEY"),
  CLOUDINARY_API_SECRET: getRequiredEnv("CLOUDINARY_API_SECRET"),
  ADMIN_ORIGINS: adminOrigins,
  CUSTOMER_ORIGINS: customerOrigins,
  COOKIE_NAME: cookieName,
  RESEND_API_KEY: getOptionalEnv("RESEND_API_KEY"),
  EMAIL_FROM: getOptionalEnv("EMAIL_FROM") || "onboarding@resend.dev",
  COOKIE_SECURE: nodeEnv === "production",
  COOKIE_SAME_SITE:
    nodeEnv === "production" ? ("none" as const) : ("lax" as const),

  // WhatsApp Business Cloud API
  WHATSAPP_CLOUD_API_ENABLED: whatsappEnabled,
  WHATSAPP_GRAPH_API_VERSION: whatsappGraphApiVersion,
  WHATSAPP_PHONE_NUMBER_ID: whatsappPhoneNumberId,
  WHATSAPP_BUSINESS_ACCOUNT_ID: whatsappBusinessAccountId,
  WHATSAPP_ACCESS_TOKEN: whatsappAccessToken,
  WHATSAPP_APP_SECRET: whatsappAppSecret,
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: whatsappWebhookVerifyToken,
};
