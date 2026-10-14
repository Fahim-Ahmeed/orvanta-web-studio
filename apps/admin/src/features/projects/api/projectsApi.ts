
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteProjectResponse,
  ProjectInput,
  ProjectResponse,
  ProjectsResponse,
} from "../types/project.types";

export const projectsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
   getProjects: builder.query<ProjectsResponse, number>({
  query: (page) => `projects?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.projects.map(({ _id }) => ({
                type: "Projects" as const,
                id: _id,
              })),
              { type: "Projects" as const, id: "LIST" },
            ]
          : [{ type: "Projects", id: "LIST" }],
    }),

    getProjectById: builder.query<ProjectResponse, string>({
      query: (id) => `projects/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Projects", id },
      ],
    }),

    createProject: builder.mutation<
      ProjectResponse,
      ProjectInput
    >({
      query: (body) => ({
        url: "projects",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Projects", id: "LIST" }],
    }),

    updateProject: builder.mutation<
      ProjectResponse,
      { id: string; body: ProjectInput }
    >({
      query: ({ id, body }) => ({
        url: `projects/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Projects", id },
        { type: "Projects", id: "LIST" },
      ],
    }),

    deleteProject: builder.mutation<
      DeleteProjectResponse,
      string
    >({
      query: (id) => ({
        url: `projects/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Projects", id },
        { type: "Projects", id: "LIST" },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
} = projectsApi;
