
import { cloudinary } from "../../../config/cloudinary";
import { env } from "../../../config/env";
import { Media } from "../models/media.model";
import type { UpdateMediaMetadataInput } from "../validators/media.validator";
import { Project } from "../../projects/models/project.model";
import { About } from "../../about/models/about.model";
export const DEFAULT_MEDIA_FOLDER = "orvanta";
import { ClientPartner } from "../../clients-partners/models/client-partner.model";
import { Testimonial } from "../../testimonials/models/testimonial.model";

type MediaResourceType = "image" | "video" | "raw";

interface CloudinaryMediaAsset {
  asset_id: string;
  public_id: string;
  secure_url: string;
  resource_type: MediaResourceType;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  asset_folder?: string;
  folder?: string;
  original_filename?: string;
  created_at: string;
}

export class MediaServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "MediaServiceError";
  }
}

export interface MediaUploadSignatureInput {
  resourceType: MediaResourceType;
  folder?: string;
}

function normalizeFolder(folder?: string): string {
  const value = (folder || DEFAULT_MEDIA_FOLDER).trim();

  if (
    value.length > 255 ||
    value.startsWith("/") ||
    value.endsWith("/") ||
    value.split("/").some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        !/^[a-zA-Z0-9_-]+$/.test(segment),
    )
  ) {
    throw new MediaServiceError("Invalid media folder.", 400);
  }

  if (
    value !== DEFAULT_MEDIA_FOLDER &&
    !value.startsWith(`${DEFAULT_MEDIA_FOLDER}/`)
  ) {
    throw new MediaServiceError(
      "Media must be stored inside the orvanta folder.",
      400,
    );
  }

  return value;
}

function getCloudinaryUploadDate(value: string | undefined): Date {
  if (!value) {
    throw new MediaServiceError(
      "Cloudinary upload date is missing.",
      502,
    );
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new MediaServiceError(
      "Cloudinary upload date is invalid.",
      502,
    );
  }

  return date;
}

/**
 * Cloudinary may return asset_folder, folder, or both.
 * For assets in dynamic folders, asset_folder is preferred.
 * public_id is only used as a fallback.
 */
function getCloudinaryFolder(asset: CloudinaryMediaAsset): string {
  if (typeof asset.asset_folder === "string") {
    return asset.asset_folder;
  }

  if (typeof asset.folder === "string") {
    return asset.folder;
  }

  const lastSlash = asset.public_id.lastIndexOf("/");

  return lastSlash >= 0
    ? asset.public_id.slice(0, lastSlash)
    : "";
}

function isInsideDefaultFolder(folder: string): boolean {
  return (
    folder === DEFAULT_MEDIA_FOLDER ||
    folder.startsWith(`${DEFAULT_MEDIA_FOLDER}/`)
  );
}

export function createUploadSignature(
  input: MediaUploadSignatureInput,
) {
  const folder = normalizeFolder(input.folder);
  const timestamp = Math.floor(Date.now() / 1000);

  const params = {
    timestamp,
    asset_folder: folder,
  };

  const signature = cloudinary.utils.api_sign_request(
    params,
    env.CLOUDINARY_API_SECRET,
  );

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    folder,
    resourceType: input.resourceType,
    signature,
  };
}

export interface ConfirmMediaUploadInput {
  assetId: string;
  publicId: string;
  resourceType: MediaResourceType;
  folder?: string;
}

export async function confirmMediaUpload(
  input: ConfirmMediaUploadInput,
) {
  const expectedFolder = normalizeFolder(input.folder);

  if (!input.assetId.trim() || !input.publicId.trim()) {
    throw new MediaServiceError(
      "Invalid uploaded asset details.",
      400,
    );
  }

  let asset: Awaited<ReturnType<typeof cloudinary.api.resource>>;

  try {
    asset = await cloudinary.api.resource(
      input.publicId,
      { resource_type: input.resourceType },
    );
  } catch {
    throw new MediaServiceError(
      "The uploaded Cloudinary asset could not be verified.",
      400,
    );
  }

  const verifiedAsset = asset as typeof asset & {
    asset_id: string;
    public_id: string;
    secure_url: string;
    resource_type: MediaResourceType;
    format: string;
    bytes: number;
    width?: number;
    height?: number;
    asset_folder?: string;
    folder?: string;
    original_filename?: string;
    created_at: string;
  };

  const verifiedFolder = getCloudinaryFolder(verifiedAsset);

  if (
    verifiedAsset.asset_id !== input.assetId ||
    verifiedAsset.public_id !== input.publicId ||
    verifiedFolder !== expectedFolder ||
    !isInsideDefaultFolder(verifiedFolder)
  ) {
    throw new MediaServiceError(
      "Cloudinary asset verification failed.",
      400,
    );
  }

  const media = await Media.findOneAndUpdate(
    { assetId: verifiedAsset.asset_id },
    {
      $set: {
        assetId: verifiedAsset.asset_id,
        publicId: verifiedAsset.public_id,
        secureUrl: verifiedAsset.secure_url,
        resourceType: verifiedAsset.resource_type,
        format: verifiedAsset.format,
        bytes: verifiedAsset.bytes,
        width: verifiedAsset.width ?? null,
        height: verifiedAsset.height ?? null,
        folder: verifiedFolder,
        originalFilename: verifiedAsset.original_filename ?? "",
        uploadedAt: getCloudinaryUploadDate(
          verifiedAsset.created_at,
        ),
      },
    },
    {
      returnDocument: "after",
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  ).exec();

  return media;
}

export async function syncCloudinaryMedia() {
  const resourceTypes: MediaResourceType[] = [
    "image",
    "video",
    "raw",
  ];

  const processedAssetIds = new Set<string>();
  let synced = 0;

  for (const resourceType of resourceTypes) {
    let nextCursor: string | undefined;

    do {
      const result = await cloudinary.api.resources({
        type: "upload",
        resource_type: resourceType,
        max_results: 500,
        ...(nextCursor ? { next_cursor: nextCursor } : {}),
      });

      const resources =
        result.resources as unknown as CloudinaryMediaAsset[];

      const operations = resources
        .filter((asset) => {
          if (
            typeof asset.asset_id !== "string" ||
            !asset.asset_id ||
            processedAssetIds.has(asset.asset_id)
          ) {
            return false;
          }

          const folder = getCloudinaryFolder(asset);

          // Only import assets inside the application's media folder.
          if (!isInsideDefaultFolder(folder)) {
            return false;
          }

          return true;
        })
        .map((asset) => {
          processedAssetIds.add(asset.asset_id);

          const folder = getCloudinaryFolder(asset);
          const uploadedAt = getCloudinaryUploadDate(
            asset.created_at,
          );

          return {
            updateOne: {
              filter: { assetId: asset.asset_id },
              update: {
                $set: {
                  assetId: asset.asset_id,
                  publicId: asset.public_id,
                  secureUrl: asset.secure_url,
                  resourceType: asset.resource_type,
                  format: asset.format,
                  bytes: asset.bytes,
                  width: asset.width ?? null,
                  height: asset.height ?? null,
                  folder,
                  originalFilename: asset.original_filename ?? "",
                  uploadedAt,
                },
              },
              upsert: true,
            },
          };
        });

      if (operations.length > 0) {
        await Media.bulkWrite(operations, { ordered: false });
        synced += operations.length;
      }

      nextCursor = result.next_cursor || undefined;
    } while (nextCursor);
  }

  return { synced };
}


export async function updateMediaMetadata(
  mediaId: string,
  input: UpdateMediaMetadataInput,
) {
  if (!/^[a-f\d]{24}$/i.test(mediaId)) {
    throw new MediaServiceError("Invalid media ID.", 400);
  }

  const media = await Media.findOneAndUpdate(
    {
      _id: mediaId,
      folder: {
        $regex: /^orvanta(?:\/|$)/,
      },
    },
    {
      $set: {
        displayName: input.displayName,
        altText: input.altText,
        tags: input.tags,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).exec();

  if (!media) {
    throw new MediaServiceError(
      "Media asset was not found.",
      404,
    );
  }

  return media;
}


export async function getMediaUsage(mediaId: string) {
  if (!/^[a-f\d]{24}$/i.test(mediaId)) {
    throw new MediaServiceError("Invalid media ID.", 400);
  }

  const media = await Media.findOne({
    _id: mediaId,
    folder: {
      $regex: /^orvanta(?:\/|$)/,
    },
  }).exec();

  if (!media) {
    throw new MediaServiceError("Media asset was not found.", 404);
  }

  const [projects, aboutProfiles, testimonials, clientPartners] =
    await Promise.all([
      Project.find({
        thumbnailUrl: media.secureUrl,
      })
        .select("_id title slug")
        .lean()
        .exec(),

      About.find({
        $or: [
          { logoAssetId: media.assetId },
          { coverImageAssetId: media.assetId },
        ],
      })
        .select("_id companyName logoAssetId coverImageAssetId")
        .lean()
        .exec(),

      Testimonial.find({
        mediaAssetId: media._id,
      })
        .select("_id reviewerName mediaAssetId")
        .lean()
        .exec(),

      ClientPartner.find({
        logoAssetId: media.assetId,
      })
        .select("_id name type logoAssetId")
        .lean()
        .exec(),
    ]);

  const usages = [
    ...projects.map((project) => ({
      type: "project-thumbnail",
      id: String(project._id),
      title: project.title,
      slug: project.slug,
    })),

    ...aboutProfiles.flatMap((profile) => {
      const profileUsages: {
        type: string;
        id: string;
        title: string;
      }[] = [];

      if (profile.logoAssetId === media.assetId) {
        profileUsages.push({
          type: "about-logo",
          id: String(profile._id),
          title: profile.companyName,
        });
      }

      if (profile.coverImageAssetId === media.assetId) {
        profileUsages.push({
          type: "about-cover-image",
          id: String(profile._id),
          title: profile.companyName,
        });
      }

      return profileUsages;
    }),

    ...testimonials.map((testimonial) => ({
      type: "testimonial-image",
      id: String(testimonial._id),
      title: testimonial.reviewerName,
    })),

    ...clientPartners.map((record) => ({
      type: record.type === "partner" ? "partner-logo" : "client-logo",
      id: String(record._id),
      title: record.name,
    })),
  ];

  return {
    mediaId: String(media._id),
    usageCount: usages.length,
    usages,
  };
}



export async function deleteMedia(mediaId: string) {
  if (!/^[a-f\d]{24}$/i.test(mediaId)) {
    throw new MediaServiceError("Invalid media ID.", 400);
  }

  const media = await Media.findOne({
    _id: mediaId,
    folder: {
      $regex: /^orvanta(?:\/|$)/,
    },
  }).exec();

  if (!media) {
    throw new MediaServiceError("Media asset was not found.", 404);
  }

  const usage = await getMediaUsage(mediaId);

  if (usage.usageCount > 0) {
  throw new MediaServiceError(
    "This media asset is currently used by content and cannot be deleted.",
    409,
    usage,
  );
}

  let deletionResult: { result?: string };

  try {
    deletionResult = await cloudinary.uploader.destroy(
      media.publicId,
      {
        resource_type: media.resourceType,
        invalidate: true,
      },
    );
  } catch {
    throw new MediaServiceError(
      "Cloudinary deletion failed. The database record was retained.",
      502,
    );
  }

  if (
    deletionResult.result !== "ok" &&
    deletionResult.result !== "not found"
  ) {
    throw new MediaServiceError(
      "Cloudinary did not confirm deletion. The database record was retained.",
      502,
    );
  }

  await Media.deleteOne({ _id: media._id }).exec();

  return {
    mediaId: String(media._id),
    message: "Media asset deleted successfully.",
  };
}
export async function getMediaById(mediaId: string) {
  if (!/^[a-f\d]{24}$/i.test(mediaId)) {
    throw new MediaServiceError("Invalid media ID.", 400);
  }

  const media = await Media.findOne({
    _id: mediaId,
    folder: {
      $regex: /^orvanta(?:\/|$)/,
    },
  }).exec();

  if (!media) {
    throw new MediaServiceError("Media asset was not found.", 404);
  }

  return media;
}