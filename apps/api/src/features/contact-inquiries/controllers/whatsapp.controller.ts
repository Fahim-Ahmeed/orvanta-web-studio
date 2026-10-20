import type { Request, Response } from "express";
import {
  sendWhatsAppMessage,
  WhatsAppServiceError,
} from "../services/whatsapp.service";
import { validateWhatsAppMessage } from "../validators/whatsapp.validator";

export async function sendWhatsAppMessageController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateWhatsAppMessage(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const result = await sendWhatsAppMessage(
      req.params.id as string,
      validation.data.message,
    );

    res.status(200).json({
      success: true,
      message: "WhatsApp message accepted by the provider.",
      whatsappMessage: result.message,
    });
  } catch (error) {
    if (error instanceof WhatsAppServiceError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("WhatsApp send request failed.", {
      inquiryId: req.params.id,
    });

    res.status(500).json({
      success: false,
      message: "Unable to process the WhatsApp request.",
    });
  }
}
