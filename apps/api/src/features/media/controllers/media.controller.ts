import { createPaginationMeta } from "../../../shared/pagination/pagination.utils";
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import {
  createUploadSignature,
  confirmMediaUpload,
  syncCloudinaryMedia,
  updateMediaMetadata,
  getMediaUsage,
  getMediaById,
  deleteMedia,
  MediaServiceError,
  DEFAULT_MEDIA_FOLDER,
} from "../services/media.service";
import {
  validateUploadSignature,
  validateConfirmUpload,
  validateMediaList,
  validateUpdateMediaMetadata,
} from "../validators/media.validator"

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
      ...(error.details !== undefined
        ? { details: error.details }
        : {}),
    });
    return;
  }

  next(error);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

  const {
    page,
    limit,
    resourceType,
    folder,
    search,
    sortBy,
    sortOrder,
    dateFrom,
    dateTo,
  } = validation.data;

  const filter: Record<string, unknown> = {};

  // Always keep the gallery limited to the application's root folder.
  // Selecting "all" means all folders inside "orvanta", not every
  // unrelated folder in the Cloudinary account.
  const rootPattern = `^${escapeRegex(DEFAULT_MEDIA_FOLDER)}(?:/|$)`;

  if (folder === "all" || folder === DEFAULT_MEDIA_FOLDER) {
    filter.folder = { $regex: rootPattern };
  } else {
    const escapedFolder = escapeRegex(folder);

    filter.folder = {
      $regex: `^${escapedFolder}(?:/|$)`,
    };
  }

  if (resourceType) {
    filter.resourceType = resourceType;
  }

  if (search) {
    const escapedSearch = escapeRegex(search);

    filter.$or = [
      {
        originalFilename: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        displayName: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        publicId: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
      {
        tags: {
          $regex: escapedSearch,
          $options: "i",
        },
      },
    ];
  }

  if (dateFrom || dateTo) {
    const uploadedAt: Record<string, Date> = {};

    if (dateFrom) {
      uploadedAt.$gte = new Date(
        `${dateFrom}T00:00:00.000Z`,
      );
    }

    if (dateTo) {
      const exclusiveEnd = new Date(
        `${dateTo}T00:00:00.000Z`,
      );

      exclusiveEnd.setUTCDate(
        exclusiveEnd.getUTCDate() + 1,
      );

      uploadedAt.$lt = exclusiveEnd;
    }

    filter.uploadedAt = uploadedAt;
  }

  const sortDirection = sortOrder === "asc" ? 1 : -1;

  // Keep compatibility with the existing Admin query parameter.
  const sortField =
    sortBy === "createdAt" ? "uploadedAt" : sortBy;

  const sortOptions: Record<string, 1 | -1> = {
    [sortField]: sortDirection,
    _id: sortDirection,
  };

  try {
    const [media, total] = await Promise.all([
      Media.find(filter)
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),

      Media.countDocuments(filter).exec(),
    ]);

    res.status(200).json({
      success: true,
      media,
      pagination: createPaginationMeta(page, limit, total),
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
    handleMediaError(error, next, res);
  }
}

export async function updateMediaMetadataController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const validation = validateUpdateMediaMetadata(req.body);

  if (!validation.success || !validation.data) {
    res.status(400).json({
      success: false,
      message: validation.message,
    });
    return;
  }

  try {
  const mediaId = req.params.mediaId;

if (typeof mediaId !== "string") {
  res.status(400).json({
    success: false,
    message: "Invalid media ID.",
  });
  return;
}

const media = await updateMediaMetadata(
  mediaId,
  validation.data,
);
    res.status(200).json({
      success: true,
      message: "Media metadata updated successfully.",
      media,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}
export async function getMediaUsageController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const mediaId = req.params.mediaId;

  if (typeof mediaId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid media ID.",
    });
    return;
  }

  try {
    const usage = await getMediaUsage(mediaId);

    res.status(200).json({
      success: true,
      ...usage,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}

export async function deleteMediaController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const mediaId = req.params.mediaId;

  if (typeof mediaId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid media ID.",
    });
    return;
  }

  try {
    const result = await deleteMedia(mediaId);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}export async function getMediaByIdController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const mediaId = req.params.mediaId;

  if (typeof mediaId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid media ID.",
    });
    return;
  }

  try {
    const media = await getMediaById(mediaId);

    res.status(200).json({
      success: true,
      message: "Media retrieved successfully.",
      media,
    });
  } catch (error) {
    handleMediaError(error, next, res);
  }
}