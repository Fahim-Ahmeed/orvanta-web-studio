
import type {
  ValidationResult,
} from "../../../shared/validation/validation.types";

export type ContactInquiryStatus =
  | "new"
  | "in_progress"
  | "replied"
  | "closed";

export interface ValidatedContactInquiryInput {
  name: string;
  email: string;
  phoneNumber: string;
  company: string;
  service: string;
  subject: string;
  message: string;
}

const allowedFields = new Set([
  "name",
  "email",
  "phoneNumber",
  "company",
  "service",
  "subject",
  "message",
  "website",
]);

function isRecord(
  input: unknown,
): input is Record<string, unknown> {
  return (
    typeof input === "object" &&
    input !== null &&
    !Array.isArray(input)
  );
}

function optionalText(
  input: unknown,
  field: string,
  maxLength: number,
): ValidationResult<string> {
  if (input === undefined) {
    return { success: true, data: "" };
  }

  if (typeof input !== "string") {
    return {
      success: false,
      message: `${field} must be a string.`,
    };
  }

  const value = input.trim();

  if (value.length > maxLength) {
    return {
      success: false,
      message: `${field} must not exceed ${maxLength} characters.`,
    };
  }

  return { success: true, data: value };
}

function validateOptionalPhoneNumber(
  input: unknown,
): ValidationResult<string> {
  const result = optionalText(input, "phoneNumber", 25);

  if (!result.success) {
    return result;
  }

  const rawValue = result.data ?? "";

  if (!rawValue) {
    return { success: true, data: "" };
  }

  const value = rawValue.replace(/[\s().-]/g, "");

  if (!/^\+?[1-9]\d{7,14}$/.test(value)) {
    return {
      success: false,
      message:
        "Enter a valid phone number with country code, e.g. +8801XXXXXXXXX.",
    };
  }

  return { success: true, data: value };
}

export function validateContactInquiryInput(
  input: unknown,
): ValidationResult<ValidatedContactInquiryInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "Request body must be an object.",
    };
  }

  for (const key of Object.keys(input)) {
    if (!allowedFields.has(key)) {
      return {
        success: false,
        message: `Unknown field: ${key}.`,
      };
    }
  }

  if (typeof input.name !== "string") {
    return {
      success: false,
      message: "name must be a string.",
    };
  }

  const name = input.name.trim();

  if (!name || name.length > 100) {
    return {
      success: false,
      message: "name is required and must not exceed 100 characters.",
    };
  }

  if (typeof input.email !== "string") {
    return {
      success: false,
      message: "email must be a string.",
    };
  }

  const email = input.email.trim().toLowerCase();

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return {
      success: false,
      message: "Enter a valid email address.",
    };
  }

  if (typeof input.message !== "string") {
    return {
      success: false,
      message: "message must be a string.",
    };
  }

  const message = input.message.trim();

  if (message.length < 10 || message.length > 5000) {
    return {
      success: false,
      message: "message must contain 10 to 5000 characters.",
    };
  }

  const phoneNumber = validateOptionalPhoneNumber(
    input.phoneNumber,
  );
  const company = optionalText(input.company, "company", 150);
  const service = optionalText(input.service, "service", 100);
  const subject = optionalText(input.subject, "subject", 200);

  for (const result of [
    phoneNumber,
    company,
    service,
    subject,
  ]) {
    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }
  }

  if (
    input.website !== undefined &&
    typeof input.website !== "string"
  ) {
    return {
      success: false,
      message: "Invalid request.",
    };
  }

  return {
    success: true,
    data: {
      name,
      email,
      phoneNumber: phoneNumber.data ?? "",
      company: company.data ?? "",
      service: service.data ?? "",
      subject: subject.data ?? "",
      message,
    },
  };
}

export function validateContactInquiryStatus(
  input: unknown,
): ValidationResult<{ status: ContactInquiryStatus }> {
  if (
    !isRecord(input) ||
    Object.keys(input).some((key) => key !== "status")
  ) {
    return {
      success: false,
      message: "Request body must contain only status.",
    };
  }

  const allowedStatuses: ContactInquiryStatus[] = [
    "new",
    "in_progress",
    "replied",
    "closed",
  ];

  if (
    typeof input.status !== "string" ||
    !allowedStatuses.includes(
      input.status as ContactInquiryStatus,
    )
  ) {
    return {
      success: false,
      message: "Invalid inquiry status.",
    };
  }

  return {
    success: true,
    data: {
      status: input.status as ContactInquiryStatus,
    },
  };
}

export interface ContactInquiryReplyInput {
  subject: string;
  message: string;
}

export function validateContactInquiryReply(
  input: unknown,
):
  | { success: true; data: ContactInquiryReplyInput }
  | { success: false; message: string } {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid reply body is required.",
    };
  }

  if (
    Object.keys(input).some(
      (key) => key !== "subject" && key !== "message",
    )
  ) {
    return {
      success: false,
      message: "Reply body contains an unknown field.",
    };
  }

  if (typeof input.subject !== "string") {
    return {
      success: false,
      message: "Subject is required.",
    };
  }

  if (typeof input.message !== "string") {
    return {
      success: false,
      message: "Message is required.",
    };
  }

  const subject = input.subject.trim();
  const message = input.message.trim();

  if (!subject || subject.length > 200) {
    return {
      success: false,
      message: "Subject must contain 1–200 characters.",
    };
  }

  if (!message || message.length > 5000) {
    return {
      success: false,
      message: "Message must contain 1–5000 characters.",
    };
  }

  return {
    success: true,
    data: { subject, message },
  };
}
