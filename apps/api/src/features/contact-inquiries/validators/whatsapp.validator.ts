export interface WhatsAppMessageInput {
  message: string;
}

export function validateWhatsAppMessage(
  input: unknown,
):
  | { success: true; data: WhatsAppMessageInput }
  | { success: false; message: string } {
  if (
    typeof input !== "object" ||
    input === null ||
    Array.isArray(input)
  ) {
    return {
      success: false,
      message: "A valid message body is required.",
    };
  }

  const body = input as Record<string, unknown>;

  if (
    Object.keys(body).some((key) => key !== "message")
  ) {
    return {
      success: false,
      message: "Message body contains an unknown field.",
    };
  }

  if (typeof body.message !== "string") {
    return {
      success: false,
      message: "Message must be a string.",
    };
  }

  const message = body.message.trim();

  if (!message || message.length > 4096) {
    return {
      success: false,
      message: "Message must contain 1 to 4096 characters.",
    };
  }

  return {
    success: true,
    data: { message },
  };
}
