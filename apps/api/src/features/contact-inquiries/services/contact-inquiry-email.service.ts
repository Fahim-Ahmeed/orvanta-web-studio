import { Resend } from "resend";
import { env } from "../../../config/env";

export class ContactInquiryEmailError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContactInquiryEmailError";
  }
}

export async function sendContactInquiryReply(input: {
  to: string;
  subject: string;
  message: string;
}) {
  if (!env.RESEND_API_KEY) {
    throw new ContactInquiryEmailError(
      "Email service is not configured. Set RESEND_API_KEY.",
    );
  }

  const resend = new Resend(env.RESEND_API_KEY);

  const { data, error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to: input.to,
    subject: input.subject,
    text: input.message,
  });

  if (error || !data?.id) {
    console.error("Resend email error:", error);

    throw new ContactInquiryEmailError(
      "Email could not be sent. Please try again later.",
    );
  }

  return { emailId: data.id };
}