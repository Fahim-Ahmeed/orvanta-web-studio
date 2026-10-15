
import { baseApi } from "../../../lib/baseApi";

import type {
  DeleteServiceResponse,
  ServiceInput,
  ServiceResponse,
  ServicesResponse,
} from "../types/service.types";

export const serviceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getServices: builder.query<ServicesResponse, number>({
      query: (page) => `services?page=${page}`,
      providesTags: (result) =>
        result
          ? [
              ...result.services.map(({ _id }) => ({
                type: "Services" as const,
                id: _id,
              })),
              { type: "Services" as const, id: "LIST" },
            ]
          : [{ type: "Services" as const, id: "LIST" }],
    }),
    
getPublicServices: builder.query<ServicesResponse, number>({
  query: (page) => `services/public?page=${page}`,
  providesTags: (result) =>
    result
      ? [
          ...result.services.map(({ _id }) => ({
            type: "Services" as const,
            id: _id,
          })),
          { type: "Services" as const, id: "PUBLIC_LIST" },
        ]
      : [{ type: "Services" as const, id: "PUBLIC_LIST" }],
}),


    getServiceById: builder.query<ServiceResponse, string>({
      query: (id) => `services/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Services", id },
      ],
    }),

    createService: builder.mutation<ServiceResponse, ServiceInput>({
      query: (body) => ({
        url: "services",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Services", id: "LIST" }],
    }),

    updateService: builder.mutation<
      ServiceResponse,
      { id: string; body: ServiceInput }
    >({
      query: ({ id, body }) => ({
        url: `services/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Services", id },
        { type: "Services", id: "LIST" },
      ],
    }),

    deleteService: builder.mutation<DeleteServiceResponse, string>({
      query: (id) => ({
        url: `services/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Services", id },
        { type: "Services", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetServicesQuery,
  useGetPublicServicesQuery,
  useGetServiceByIdQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
} = serviceApi;
