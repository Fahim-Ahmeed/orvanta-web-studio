
import { baseApi } from "../../../lib/baseApi";

import type {
  ConfirmMediaUploadInput,
  MediaListParams,
  MediaListResponse,
  MediaResponse,
  UploadSignatureInput,
  UploadSignatureResponse,
} from "../types/media.types";

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMedia: builder.query<MediaListResponse, MediaListParams>({
      query: ({ page, limit = 24, resourceType, folder = "orvanta", search = "" }) => ({
        url: "media",
        params: {
          page,
          limit,
          folder,
          ...(resourceType ? { resourceType } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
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
