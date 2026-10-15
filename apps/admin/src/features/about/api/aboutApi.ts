
import { baseApi } from "@/lib/baseApi";

import type {
  AboutInput,
  AboutResponse,
  AdminAboutResponse,
  PublicAboutResponse,
} from "../types/about.types";

export const aboutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAbout: builder.query<AdminAboutResponse, void>({
      query: () => ({
        url: "about",
        method: "GET",
      }),
      providesTags: [{ type: "About", id: "PROFILE" }],
    }),

    getPublicAbout: builder.query<PublicAboutResponse, void>({
      query: () => ({
        url: "about/public",
        method: "GET",
      }),
    }),

    createAbout: builder.mutation<AboutResponse, AboutInput>({
      query: (body) => ({
        url: "about",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: "About", id: "PROFILE" },
      ],
    }),

    updateAbout: builder.mutation<AboutResponse, AboutInput>({
      query: (body) => ({
        url: "about",
        method: "PUT",
        body,
      }),
      invalidatesTags: [
        { type: "About", id: "PROFILE" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAdminAboutQuery,
  useGetPublicAboutQuery,
  useCreateAboutMutation,
  useUpdateAboutMutation,
} = aboutApi;
