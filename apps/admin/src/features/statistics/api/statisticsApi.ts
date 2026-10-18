
import { baseApi } from "@/lib/baseApi";

import type {
  DeleteStatisticsResponse,
  StatisticsInput,
  StatisticsListResponse,
  StatisticsResponse,
} from "../types/statistics.types";

export const statisticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStatistics: builder.query<
      StatisticsListResponse,
      number
    >({
      query: (page) => ({
        url: "statistics",
        params: { page },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.statistics.map(({ _id }) => ({
                type: "Statistics" as const,
                id: _id,
              })),
              { type: "Statistics" as const, id: "LIST" },
            ]
          : [{ type: "Statistics" as const, id: "LIST" }],
    }),

    getStatisticsById: builder.query<
      StatisticsResponse,
      string
    >({
      query: (id) => `statistics/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [
        { type: "Statistics", id },
      ],
    }),

    createStatistics: builder.mutation<
      StatisticsResponse,
      StatisticsInput
    >({
      query: (body) => ({
        url: "statistics",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: "Statistics", id: "LIST" },
      ],
    }),

    updateStatistics: builder.mutation<
      StatisticsResponse,
      { id: string; body: StatisticsInput }
    >({
      query: ({ id, body }) => ({
        url: `statistics/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Statistics", id },
        { type: "Statistics", id: "LIST" },
      ],
    }),

    deleteStatistics: builder.mutation<
      DeleteStatisticsResponse,
      string
    >({
      query: (id) => ({
        url: `statistics/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Statistics", id },
        { type: "Statistics", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetStatisticsQuery,
  useGetStatisticsByIdQuery,
  useCreateStatisticsMutation,
  useUpdateStatisticsMutation,
  useDeleteStatisticsMutation,
} = statisticsApi;

