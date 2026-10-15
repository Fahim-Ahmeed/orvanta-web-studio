import type { Request, Response } from "express";

import {
  createClientPartner,
  deleteClientPartner,
  getClientPartnerById,
  getClientPartners,
  getPublishedClientPartnerById,
  ClientPartnerServiceError,
  updateClientPartner,
} from "../services/client-partner.service";
import { validateClientPartnerInput } from "../validators/client-partner.validator";

function handleControllerError(
  error: unknown,
  res: Response,
): Response {
  if (error instanceof ClientPartnerServiceError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof Error && error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

export async function getClientPartnersController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const result = await getClientPartners(req.query.page, {
      type: req.query.type,
    });

    return res.status(200).json({
      success: true,
      message: "Clients and partners retrieved successfully.",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getPublicClientPartnersController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const result = await getClientPartners(req.query.page, {
      publishedOnly: true,
      type: req.query.type,
    });

    return res.status(200).json({
      success: true,
      message: "Published clients and partners retrieved successfully.",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getClientPartnerByIdController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const record = await getClientPartnerById(
      req.params.id as string,
    );

    return res.status(200).json({
      success: true,
      message: "Client/partner retrieved successfully.",
      data: record,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function getPublicClientPartnerByIdController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const record = await getPublishedClientPartnerById(
      req.params.id as string,
    );

    return res.status(200).json({
      success: true,
      message: "Published client/partner retrieved successfully.",
      data: record,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function createClientPartnerController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const validation = validateClientPartnerInput(req.body);

    if (!validation.success || !validation.data) {
      return res.status(400).json({
        success: false,
        message: validation.message ?? "Invalid client/partner input.",
      });
    }

    const record = await createClientPartner(validation.data);

    return res.status(201).json({
      success: true,
      message: "Client/partner created successfully.",
      data: record,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function updateClientPartnerController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    const validation = validateClientPartnerInput(req.body);

    if (!validation.success || !validation.data) {
      return res.status(400).json({
        success: false,
        message: validation.message ?? "Invalid client/partner input.",
      });
    }

    const record = await updateClientPartner(
      req.params.id as string,
      validation.data,
    );

    return res.status(200).json({
      success: true,
      message: "Client/partner updated successfully.",
      data: record,
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}

export async function deleteClientPartnerController(
  req: Request,
  res: Response,
): Promise<Response> {
  try {
    await deleteClientPartner(req.params.id as string);

    return res.status(200).json({
      success: true,
      message: "Client/partner deleted successfully.",
    });
  } catch (error) {
    return handleControllerError(error, res);
  }
}
