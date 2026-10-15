
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteExperienceResponse,
  ExperienceInput,
  ExperienceResponse,
  ExperiencesResponse,
} from "../types/experience.types";

export const experienceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getExperiences: builder.query<ExperiencesResponse, number>({
      query: (page) => `experiences?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.experiences.map(({ _id }) => ({
                type: "Experiences" as const,
                id: _id,
              })),
              { type: "Experiences" as const, id: "LIST" },
            ]
          : [{ type: "Experiences" as const, id: "LIST" }],
    }),

    getExperienceById: builder.query<ExperienceResponse, string>({
      query: (id) => `experiences/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Experiences", id },
      ],
    }),

    createExperience: builder.mutation<
      ExperienceResponse,
      ExperienceInput
    >({
      query: (body) => ({
        url: "experiences",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Experiences", id: "LIST" }],
    }),

    updateExperience: builder.mutation<
      ExperienceResponse,
      { id: string; body: ExperienceInput }
    >({
      query: ({ id, body }) => ({
        url: `experiences/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Experiences", id },
        { type: "Experiences", id: "LIST" },
      ],
    }),

    deleteExperience: builder.mutation<
      DeleteExperienceResponse,
      string
    >({
      query: (id) => ({
        url: `experiences/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Experiences", id },
        { type: "Experiences", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetExperiencesQuery,
  useGetExperienceByIdQuery,
  useCreateExperienceMutation,
  useUpdateExperienceMutation,
  useDeleteExperienceMutation,
} = experienceApi;
