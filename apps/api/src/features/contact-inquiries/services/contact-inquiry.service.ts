
import mongoose from "mongoose";
import {
  ContactInquiry,
} from "../models/contact-inquiry.model";
import type {
  ValidatedContactInquiryInput,
  ContactInquiryStatus,
} from "../validators/contact-inquiry.validator";
import { sendContactInquiryReply } from "./contact-inquiry-email.service";
const PAGE_SIZE = 20;

export class ContactInquiryServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "ContactInquiryServiceError";
  }
}

export async function createContactInquiry(
  input: ValidatedContactInquiryInput,
) {
  return ContactInquiry.create(input);
}

export async function getContactInquiries(
  requestedPage: unknown,
  requestedStatus: unknown,
) {
  let page = 1;

  if (requestedPage !== undefined) {
    const rawPage = Array.isArray(requestedPage)
      ? requestedPage[0]
      : requestedPage;

    const parsedPage =
      typeof rawPage === "string" &&
      /^\d+$/.test(rawPage)
        ? Number(rawPage)
        : NaN;

    if (
      !Number.isSafeInteger(parsedPage) ||
      parsedPage < 1 ||
      parsedPage > 1_000_000
    ) {
      throw new ContactInquiryServiceError(
        "page must be a positive integer.",
        400,
      );
    }

    page = parsedPage;
  }

  const filter: {
    status?: ContactInquiryStatus;
  } = {};

  if (requestedStatus !== undefined) {
    if (
      typeof requestedStatus !== "string" ||
      !["new", "in_progress", "replied", "closed"].includes(
        requestedStatus,
      )
    ) {
      throw new ContactInquiryServiceError(
        "Invalid inquiry status filter.",
        400,
      );
    }

    filter.status = requestedStatus as ContactInquiryStatus;
  }

  const [items, total] = await Promise.all([
    ContactInquiry.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    ContactInquiry.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit: PAGE_SIZE,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
    },
  };
}

export async function getContactInquiryById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ContactInquiryServiceError(
      "Invalid inquiry ID.",
      400,
    );
  }

  const inquiry = await ContactInquiry.findById(id).lean();

  if (!inquiry) {
    throw new ContactInquiryServiceError(
      "Contact inquiry not found.",
      404,
    );
  }

  return inquiry;
}

export async function updateContactInquiryStatus(
  id: string,
  status: ContactInquiryStatus,
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ContactInquiryServiceError(
      "Invalid inquiry ID.",
      400,
    );
  }

  const inquiry = await ContactInquiry.findByIdAndUpdate(
    id,
    { $set: { status } },
    { new: true, runValidators: true },
  ).lean();

  if (!inquiry) {
    throw new ContactInquiryServiceError(
      "Contact inquiry not found.",
      404,
    );
  }

  return inquiry;
}
export async function replyToContactInquiry(
  id: string,
  input: { subject: string; message: string },
) {
  if (!mongoose.isValidObjectId(id)) {
    throw new ContactInquiryServiceError(
      "Invalid inquiry ID.",
      400,
    );
  }

  const inquiry = await ContactInquiry.findById(id);

  if (!inquiry) {
    throw new ContactInquiryServiceError(
      "Contact inquiry not found.",
      404,
    );
  }

  const result = await sendContactInquiryReply({
    to: inquiry.email,
    subject: input.subject,
    message: input.message,
  });

  inquiry.replyHistory.push({
    subject: input.subject,
    message: input.message,
    sentAt: new Date(),
    providerEmailId: result.emailId,
  });

  inquiry.status = "replied";

  await inquiry.save();

  return inquiry.toObject();
}