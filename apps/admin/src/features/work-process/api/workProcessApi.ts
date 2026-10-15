
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteWorkProcessResponse,
  WorkProcess,
  WorkProcessInput,
  WorkProcessListResponse,
  WorkProcessResponse,
} from "../types/work-process.types";

export const workProcessApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWorkProcesses: builder.query<
      WorkProcessListResponse,
      number
    >({
      query: (page) => `work-process?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.workProcesses.map(({ _id }) => ({
                type: "WorkProcess" as const,
                id: _id,
              })),
              { type: "WorkProcess" as const, id: "LIST" },
            ]
          : [{ type: "WorkProcess" as const, id: "LIST" }],
    }),

    getWorkProcessById: builder.query<
      WorkProcessResponse,
      string
    >({
      query: (id) =>
        `work-process/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [
        { type: "WorkProcess", id },
      ],
    }),

    createWorkProcess: builder.mutation<
      WorkProcessResponse,
      WorkProcessInput
    >({
      query: (body) => ({
        url: "work-process",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: "WorkProcess", id: "LIST" },
      ],
    }),

    updateWorkProcess: builder.mutation<
      WorkProcessResponse,
      { id: string; body: WorkProcessInput }
    >({
      query: ({ id, body }) => ({
        url: `work-process/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "WorkProcess", id },
        { type: "WorkProcess", id: "LIST" },
      ],
    }),

    deleteWorkProcess: builder.mutation<
      DeleteWorkProcessResponse,
      string
    >({
      query: (id) => ({
        url: `work-process/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "WorkProcess", id },
        { type: "WorkProcess", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetWorkProcessesQuery,
  useGetWorkProcessByIdQuery,
  useCreateWorkProcessMutation,
  useUpdateWorkProcessMutation,
  useDeleteWorkProcessMutation,
} = workProcessApi;
