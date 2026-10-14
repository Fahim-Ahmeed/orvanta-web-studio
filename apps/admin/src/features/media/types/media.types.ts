export type MediaResourceType = "image" | "video" | "raw";

export interface MediaItem {
  _id: string;
  assetId: string;
  publicId: string;
  secureUrl: string;
  resourceType: MediaResourceType;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  folder: string;
  originalFilename: string;
  displayName: string;
  altText: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface MediaListResponse {
  success: boolean;
  media: MediaItem[];
  pagination: MediaPagination;
}

export interface MediaResponse {
  success: boolean;
  message: string;
  media: MediaItem;
}

export interface UploadSignatureResponse {
  success: boolean;
  signature: {
    cloudName: string;
    apiKey: string;
    timestamp: number;
    folder: string;
    resourceType: MediaResourceType;
    signature: string;
  };
}

export interface UploadSignatureInput {
  resourceType: MediaResourceType;
  folder?: string;
}

export interface ConfirmMediaUploadInput {
  assetId: string;
  publicId: string;
  resourceType: MediaResourceType;
  folder?: string;
}

export interface MediaListParams {
  page: number;
  limit?: number;
  resourceType?: MediaResourceType;
  folder?: string;
  search?: string;
}
