
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteFAQResponse,
  FAQInput,
  FAQListResponse,
  FAQResponse,
} from "../types/faq.types";

export const faqApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFAQs: builder.query<FAQListResponse, number>({
      query: (page) => `faqs?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.faqs.map(({ _id }) => ({
                type: "FAQs" as const,
                id: _id,
              })),
              { type: "FAQs" as const, id: "LIST" },
            ]
          : [{ type: "FAQs" as const, id: "LIST" }],
    }),

    getFAQById: builder.query<FAQResponse, string>({
      query: (id) => `faqs/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [
        { type: "FAQs", id },
      ],
    }),

    createFAQ: builder.mutation<FAQResponse, FAQInput>({
      query: (body) => ({
        url: "faqs",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "FAQs", id: "LIST" }],
    }),

    updateFAQ: builder.mutation<
      FAQResponse,
      { id: string; body: FAQInput }
    >({
      query: ({ id, body }) => ({
        url: `faqs/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "FAQs", id },
        { type: "FAQs", id: "LIST" },
      ],
    }),

    deleteFAQ: builder.mutation<DeleteFAQResponse, string>({
      query: (id) => ({
        url: `faqs/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "FAQs", id },
        { type: "FAQs", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetFAQsQuery,
  useGetFAQByIdQuery,
  useCreateFAQMutation,
  useUpdateFAQMutation,
  useDeleteFAQMutation,
} = faqApi;
