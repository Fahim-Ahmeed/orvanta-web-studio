
import { baseApi } from "@/lib/baseApi";
import type {
  ConfirmMediaUploadInput,
  MediaItem,
  MediaListResponse,
  MediaResponse,
  MediaResourceType,
  UploadSignatureInput,
  UploadSignatureResponse,
} from "../types/media.types";

export type MediaSortBy =
  | "createdAt"
  | "originalFilename"
  | "bytes"
  | "format";

export type MediaSortOrder = "asc" | "desc";

export interface GetMediaParams {
  page: number;
  limit?: number;
  resourceType?: MediaResourceType;
  folder?: string;
  search?: string;
  sortBy?: MediaSortBy;
  sortOrder?: MediaSortOrder;
  dateFrom?: string;
  dateTo?: string;
}

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMedia: builder.query<MediaListResponse, GetMediaParams>({
      query: ({
        page,
        limit = 24,
        resourceType,
        folder = "all",
        search = "",
        sortBy = "createdAt",
        sortOrder = "desc",
        dateFrom,
        dateTo,
      }) => ({
        url: "media",
        params: {
          page,
          limit,
          folder,
          search,
          sortBy,
          sortOrder,
          ...(resourceType ? { resourceType } : {}),
          ...(dateFrom ? { dateFrom } : {}),
          ...(dateTo ? { dateTo } : {}),
        },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.media.map(({ _id }) => ({
                type: "Media" as const,
                id: _id,
              })),
              { type: "Media" as const, id: "LIST" },
            ]
          : [{ type: "Media" as const, id: "LIST" }],
    }),

    createMediaUploadSignature: builder.mutation<
      UploadSignatureResponse,
      UploadSignatureInput
    >({
      query: (body) => ({
        url: "media/upload-signature",
        method: "POST",
        body,
      }),
    }),

    confirmMediaUpload: builder.mutation<
      MediaResponse,
      ConfirmMediaUploadInput
    >({
      query: (body) => ({
        url: "media/confirm",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Media", id: "LIST" }],
    }),

    syncMedia: builder.mutation<
      { success: boolean; message: string; synced: number },
      void
    >({
      query: () => ({
        url: "media/sync",
        method: "POST",
      }),
      invalidatesTags: [{ type: "Media", id: "LIST" }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetMediaQuery,
  useCreateMediaUploadSignatureMutation,
  useConfirmMediaUploadMutation,
  useSyncMediaMutation,
} = mediaApi;
