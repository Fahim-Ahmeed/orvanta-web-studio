
import { baseApi } from "@/lib/baseApi";

import type {
  ClientPartnerInput,
  ClientPartnerResponse,
  ClientPartnersResponse,
  DeleteClientPartnerResponse,
  ClientPartnerType,
} from "../types/client-partner.types";

export interface GetClientPartnersParams {
  page: number;
  type?: ClientPartnerType | "all";
}

export const clientPartnerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getClientPartners: builder.query<
      ClientPartnersResponse,
      GetClientPartnersParams
    >({
      query: ({ page, type = "all" }) => ({
        url: "clients-partners",
        params: {
          page,
          ...(type !== "all" ? { type } : {}),
        },
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({
                type: "ClientsPartners" as const,
                id: _id,
              })),
              { type: "ClientsPartners" as const, id: "LIST" },
            ]
          : [{ type: "ClientsPartners" as const, id: "LIST" }],
    }),

    getClientPartnerById: builder.query<ClientPartnerResponse, string>({
      query: (id) => `clients-partners/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [
        { type: "ClientsPartners", id },
      ],
    }),

    createClientPartner: builder.mutation<
      ClientPartnerResponse,
      ClientPartnerInput
    >({
      query: (body) => ({
        url: "clients-partners",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "ClientsPartners", id: "LIST" }],
    }),

    updateClientPartner: builder.mutation<
      ClientPartnerResponse,
      { id: string; body: ClientPartnerInput }
    >({
      query: ({ id, body }) => ({
        url: `clients-partners/${encodeURIComponent(id)}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ClientsPartners", id },
        { type: "ClientsPartners", id: "LIST" },
      ],
    }),

    deleteClientPartner: builder.mutation<
      DeleteClientPartnerResponse,
      string
    >({
      query: (id) => ({
        url: `clients-partners/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "ClientsPartners", id },
        { type: "ClientsPartners", id: "LIST" },
      ],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetClientPartnersQuery,
  useGetClientPartnerByIdQuery,
  useCreateClientPartnerMutation,
  useUpdateClientPartnerMutation,
  useDeleteClientPartnerMutation,
} = clientPartnerApi;
