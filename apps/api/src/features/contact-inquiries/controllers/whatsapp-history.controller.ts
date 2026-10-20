import mongoose from "mongoose";
import type { Request, Response } from "express";
import { WhatsAppMessage } from "../models/whatsapp-message.model";
import { ContactInquiryServiceError } from "../services/contact-inquiry.service";

export async function getWhatsAppMessageHistoryController(
  req: Request,
  res: Response,
): Promise<void> {
  const inquiryId = req.params.id as string;

  if (!mongoose.isValidObjectId(inquiryId)) {
    res.status(400).json({
      success: false,
      message: "Invalid inquiry ID.",
    });
    return;
  }

  try {
    const messages = await WhatsAppMessage.find({
      inquiryId,
    })
      .sort({ createdAt: 1, _id: 1 })
      .limit(200)
      .lean();

    res.status(200).json({
      success: true,
      message: "WhatsApp message history retrieved successfully.",
      messages,
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve WhatsApp message history.",
    });
  }
}
