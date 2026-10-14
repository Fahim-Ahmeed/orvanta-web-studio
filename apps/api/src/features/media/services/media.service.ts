
import { cloudinary } from "../../../config/cloudinary";
import { Media } from "../models/media.model";
import { env } from "../../../config/env";
export const DEFAULT_MEDIA_FOLDER = "orvanta";

export class MediaServiceError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "MediaServiceError";
  }
}

export interface MediaUploadSignatureInput {
  resourceType: "image" | "video" | "raw";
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
  resourceType: "image" | "video" | "raw";
  folder?: string;
}

export async function confirmMediaUpload(
  input: ConfirmMediaUploadInput,
) {
  const folder = normalizeFolder(input.folder);

 if (!input.assetId.trim() || !input.publicId.trim()) {
    throw new MediaServiceError(
      "Invalid uploaded asset details.",
      400,
    );
  }

  let asset: Awaited<
    ReturnType<typeof cloudinary.api.resource>
  >;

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

 const verifiedFolder = asset.asset_folder || asset.folder || folder;

  if (
    asset.asset_id !== input.assetId ||
    asset.public_id !== input.publicId ||
    verifiedFolder !== folder
  ) {
    throw new MediaServiceError(
      "Cloudinary asset verification failed.",
      400,
    );
  }

  const media = await Media.findOneAndUpdate(
    { assetId: asset.asset_id },
    {
      $set: {
        assetId: asset.asset_id,
        publicId: asset.public_id,
        secureUrl: asset.secure_url,
        resourceType: asset.resource_type,
        format: asset.format,
        bytes: asset.bytes,
        width: asset.width ?? null,
        height: asset.height ?? null,
        folder: verifiedFolder,
        originalFilename: asset.original_filename ?? "",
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
  const resourceTypes = ["image", "video", "raw"] as const;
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

      const resources = result.resources as unknown as Array<{
        asset_id: string;
        public_id: string;
        secure_url: string;
        resource_type: "image" | "video" | "raw";
        format: string;
        bytes: number;
        width?: number;
        height?: number;
        asset_folder?: string;
        folder?: string;
        original_filename?: string;
      }>;

      const operations = resources
        .filter(
          (asset) =>
            typeof asset.asset_id === "string" &&
            asset.asset_id.length > 0 &&
            !processedAssetIds.has(asset.asset_id),
        )
        .map((asset) => {
          processedAssetIds.add(asset.asset_id);

          const publicIdFolder = asset.public_id.includes("/")
            ? asset.public_id.slice(0, asset.public_id.lastIndexOf("/"))
            : "";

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
                  folder:
                    asset.asset_folder ??
                    asset.folder ??
                    publicIdFolder,
                  originalFilename: asset.original_filename ?? "",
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


