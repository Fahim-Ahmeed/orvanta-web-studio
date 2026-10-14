
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createUploadSignature,
  confirmMediaUpload,
  syncCloudinaryMedia,
  MediaServiceError,
} from "../services/media.service";

import {
  validateUploadSignature,
  validateConfirmUpload,
  validateMediaList,
} from "../validators/media.validator";

import { Media } from "../models/media.model";

function handleMediaError(
  error: unknown,
  next: NextFunction,
  res: Response,
): void {
  if (error instanceof MediaServiceError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
    return;
  }

  next(error);
}

export async function createUploadSignatureController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateUploadSignature(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const signature = createUploadSignature(validation.data);

    res.status(200).json({
      success: true,
      signature,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}

export async function confirmMediaUploadController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateConfirmUpload(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
    const media = await confirmMediaUpload(validation.data);

    res.status(200).json({
      success: true,
      message: "Media uploaded and verified successfully.",
      media,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}

export async function getMediaController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateMediaList(
    req.query as Record<string, unknown>,
  );

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  const { page, limit, resourceType, folder, search } =
    validation.data;



const escapedFolder = folder.replace(
  /[.*+?^${}()|[\]\\]/g,
  "\\$&",
);

const filter: Record<string, unknown> =
  folder === "all"
    ? {}
    : {
        folder: {
          $regex: `^${escapedFolder}(?:/|$)`,
        },
      };

  if (resourceType) {
    filter.resourceType = resourceType;
  }

  if (search) {
    const escapedSearch = search.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );

    filter.$or = [
      { originalFilename: { $regex: escapedSearch, $options: "i" } },
      { displayName: { $regex: escapedSearch, $options: "i" } },
      { publicId: { $regex: escapedSearch, $options: "i" } },
      { tags: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  try {
    const [media, total] = await Promise.all([
      Media.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),

      Media.countDocuments(filter).exec(),
    ]);

    res.status(200).json({
      success: true,
      media,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
}
export async function syncCloudinaryMediaController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await syncCloudinaryMedia();

    res.status(200).json({
      success: true,
      message: "Cloudinary media sync completed.",
      synced: result.synced,
    });
  } catch (error) {
    next(error);
  }
}