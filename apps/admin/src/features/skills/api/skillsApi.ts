
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteSkillResponse,
  SkillInput,
  SkillResponse,
  SkillsResponse,
} from "../types/skill.types";

export const skillsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSkills: builder.query<SkillsResponse, number>({
      query: (page) => `skills?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.skills.map(({ _id }) => ({
                type: "Skills" as const,
                id: _id,
              })),
              { type: "Skills" as const, id: "LIST" },
            ]
          : [{ type: "Skills" as const, id: "LIST" }],
    }),

    getSkillById: builder.query<SkillResponse, string>({
      query: (id) => `skills/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Skills", id },
      ],
    }),

    createSkill: builder.mutation<SkillResponse, SkillInput>({
      query: (body) => ({
        url: "skills",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Skills", id: "LIST" }],
    }),

    updateSkill: builder.mutation<
      SkillResponse,
      { id: string; body: SkillInput }
    >({
      query: ({ id, body }) => ({
        url: `skills/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Skills", id },
        { type: "Skills", id: "LIST" },
      ],
    }),

    deleteSkill: builder.mutation<DeleteSkillResponse, string>({
      query: (id) => ({
        url: `skills/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Skills", id },
        { type: "Skills", id: "LIST" },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetSkillsQuery,
  useGetSkillByIdQuery,
  useCreateSkillMutation,
  useUpdateSkillMutation,
  useDeleteSkillMutation,
} = skillsApi;
