
import type { Request, Response } from "express";

import type { ApiSuccessResponse } from "../../../shared/http/api-response";
import {
  createService,
  deleteService,
  getPublishedServiceById,
  getServiceById,
  getServiceBySlug,
  getServices,
  parseServicesPage,
  ServiceServiceError,
  updateService,
} from "../services/service.service";
import { validateServiceInput } from "../validators/service.validator";

function handleServiceError(res: Response, error: unknown): void {
  if (error instanceof ServiceServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  console.error("Service API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected error occurred.",
  });
}

function getServiceId(req: Request): string {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new ServiceServiceError("Invalid service ID.", 400);
  }

  return id;
}

export async function createServiceController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateServiceInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message ?? "Invalid service data.",
    });
    return;
  }

  try {
    const service = await createService(validation.data);

    res.status(201).json({
      success: true,
      message: "Service created successfully.",
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getServicesController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseServicesPage(req.query.page);
    const result = await getServices(page);

    const response: ApiSuccessResponse<{
      services: typeof result.items;
      pagination: typeof result.pagination;
    }> = {
      success: true,
      services: result.items,
      pagination: result.pagination,
    };

    res.status(200).json(response);
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getPublicServicesController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const page = parseServicesPage(req.query.page);
    const result = await getServices(page, true);

    res.status(200).json({
      success: true,
      services: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getServiceByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const service = await getServiceById(getServiceId(req));

    if (!service) {
      res.status(404).json({
        success: false,
        message: "Service not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getPublicServiceByIdController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const service = await getPublishedServiceById(getServiceId(req));

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getServiceBySlugController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const slug = req.params.slug;

    if (typeof slug !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid service slug.",
      });
      return;
    }

    const service = await getServiceBySlug(slug);

    if (!service) {
      res.status(404).json({
        success: false,
        message: "Service not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function getPublicServiceBySlugController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const slug = req.params.slug;

    if (typeof slug !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid service slug.",
      });
      return;
    }

    const service = await getServiceBySlug(slug, true);

    if (!service) {
      res.status(404).json({
        success: false,
        message: "Service not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function updateServiceController(
  req: Request,
  res: Response,
): Promise<void> {
  const validation = validateServiceInput(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message ?? "Invalid service data.",
    });
    return;
  }

  try {
    const service = await updateService(
      getServiceId(req),
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Service updated successfully.",
      service,
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}

export async function deleteServiceController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    await deleteService(getServiceId(req));

    res.status(200).json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    handleServiceError(res, error);
  }
}
