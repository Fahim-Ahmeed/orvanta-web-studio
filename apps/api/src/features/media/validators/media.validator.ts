
export type MediaResourceType = "image" | "video" | "raw";

export interface UploadSignatureInput {
  resourceType: MediaResourceType;
  folder: string;
}

export interface ConfirmUploadInput {
  assetId: string;
  publicId: string;
  resourceType: MediaResourceType;
  folder: string;
}

export interface MediaListInput {
  page: number;
  limit: number;
  resourceType?: MediaResourceType;
  folder: string;
  search: string;
}

export interface ValidationResult<T> {
  success: boolean;
  data?: T;
  message?: string;
}

const RESOURCE_TYPES: MediaResourceType[] = [
  "image",
  "video",
  "raw",
];

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validateFolder(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const folder = value.trim();

  if (
    folder.length === 0 ||
    folder.length > 255 ||
    folder.startsWith("/") ||
    folder.endsWith("/") ||
    folder.split("/").some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        !/^[a-zA-Z0-9_-]+$/.test(segment),
    )
  ) {
    return null;
  }

  return folder;
}

function validateResourceType(
  value: unknown,
): MediaResourceType | null {
  return typeof value === "string" &&
    RESOURCE_TYPES.includes(value as MediaResourceType)
    ? (value as MediaResourceType)
    : null;
}

export function validateUploadSignature(
  input: unknown,
): ValidationResult<UploadSignatureInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid upload request is required.",
    };
  }

  const allowed = new Set(["resourceType", "folder"]);

  if (Object.keys(input).some((key) => !allowed.has(key))) {
    return {
      success: false,
      message: "The request contains unsupported fields.",
    };
  }

  const resourceType = validateResourceType(
    input.resourceType ?? "image",
  );

  const folder = validateFolder(input.folder ?? "orvanta");

  if (!resourceType || !folder) {
    return {
      success: false,
      message: "Invalid resource type or folder.",
    };
  }

  return {
    success: true,
    data: { resourceType, folder },
  };
}

export function validateConfirmUpload(
  input: unknown,
): ValidationResult<ConfirmUploadInput> {
  if (!isRecord(input)) {
    return {
      success: false,
      message: "A valid upload confirmation is required.",
    };
  }

  const allowed = new Set([
    "assetId",
    "publicId",
    "resourceType",
    "folder",
  ]);

  if (Object.keys(input).some((key) => !allowed.has(key))) {
    return {
      success: false,
      message: "The request contains unsupported fields.",
    };
  }

  const { assetId, publicId } = input;
  const resourceType = validateResourceType(input.resourceType);
  const folder = validateFolder(input.folder ?? "orvanta");

  if (
    typeof assetId !== "string" ||
    assetId.trim().length === 0 ||
    assetId.length > 255 ||
    typeof publicId !== "string" ||
    publicId.trim().length === 0 ||
    publicId.length > 1000 ||
    !resourceType ||
    !folder
  ) {
    return {
      success: false,
      message: "Invalid uploaded asset details.",
    };
  }

  return {
    success: true,
    data: {
      assetId: assetId.trim(),
      publicId: publicId.trim(),
      resourceType,
      folder,
    },
  };
}

export function validateMediaList(
  query: Record<string, unknown>,
): ValidationResult<MediaListInput> {
  const allowed = new Set([
    "page",
    "limit",
    "resourceType",
    "folder",
    "search",
  ]);

  if (Object.keys(query).some((key) => !allowed.has(key))) {
    return {
      success: false,
      message: "The query contains unsupported parameters.",
    };
  }

  const pageValue = query.page ?? "1";
  const limitValue = query.limit ?? "24";

  if (
    typeof pageValue !== "string" ||
    !/^[1-9]\d*$/.test(pageValue) ||
    typeof limitValue !== "string" ||
    !/^[1-9]\d*$/.test(limitValue)
  ) {
    return {
      success: false,
      message: "Page and limit must be positive integers.",
    };
  }

  const page = Number(pageValue);
  const limit = Number(limitValue);

  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    limit > 100 ||
    !Number.isSafeInteger((page - 1) * limit)
  ) {
    return {
      success: false,
      message: "Invalid pagination values.",
    };
  }

  const resourceType =
    query.resourceType === undefined
      ? undefined
      : validateResourceType(query.resourceType);
const folderValue = query.folder ?? "all";

const folder =
  folderValue === "all"
    ? "all"
    : validateFolder(folderValue);
  const search = query.search ?? "";

  if (
    (query.resourceType !== undefined && !resourceType) ||
    !folder ||
    typeof search !== "string" ||
    search.length > 100
  ) {
    return {
      success: false,
      message: "Invalid media filter values.",
    };
  }

  return {
    success: true,
    data: {
      page,
      limit,
      resourceType: resourceType ?? undefined,
      folder,
      search: search.trim(),
    },
  };
}