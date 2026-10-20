import { baseApi } from "../../../lib/baseApi";

import type {
  LeadListResponse,
  LeadResponse,
  LeadStatus,
  UpdateLeadStatusInput,
  SendLeadReplyInput,
  WhatsAppHistoryResponse,
  SendWhatsAppMessageInput,
  SendWhatsAppMessageResponse,
} from "../types/lead.types";

export const leadsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLeads: builder.query<
      LeadListResponse,
      { page: number; status?: LeadStatus | "all" }
    >({
      query: ({ page, status = "all" }) => {
        const params = new URLSearchParams({ page: String(page) });

        if (status !== "all") {
          params.set("status", status);
        }

        return `contact-inquiries?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.inquiries.map(({ _id }) => ({
                type: "ContactInquiries" as const,
                id: _id,
              })),
              { type: "ContactInquiries" as const, id: "LIST" },
            ]
          : [{ type: "ContactInquiries" as const, id: "LIST" }],
    }),

    getLeadById: builder.query<LeadResponse, string>({
      query: (id) => `contact-inquiries/${encodeURIComponent(id)}`,
      providesTags: (_result, _error, id) => [
        { type: "ContactInquiries", id },
      ],
    }),

    updateLeadStatus: builder.mutation<
      LeadResponse,
      UpdateLeadStatusInput
    >({
      query: ({ id, status }) => ({
        url: `contact-inquiries/${encodeURIComponent(id)}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContactInquiries", id },
        { type: "ContactInquiries", id: "LIST" },
      ],
    }),

    sendLeadReply: builder.mutation<
      LeadResponse,
      SendLeadReplyInput
    >({
      query: ({ id, subject, message }) => ({
        url: `contact-inquiries/${encodeURIComponent(id)}/reply`,
        method: "POST",
        body: { subject, message },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContactInquiries", id },
        { type: "ContactInquiries", id: "LIST" },
      ],
    }),

    getWhatsAppHistory: builder.query<
      WhatsAppHistoryResponse,
      string
    >({
      query: (id) =>
        `contact-inquiries/${encodeURIComponent(id)}/whatsapp`,
      providesTags: (_result, _error, id) => [
        { type: "ContactInquiries", id: `WHATSAPP-${id}` },
      ],
    }),

    sendWhatsAppMessage: builder.mutation<
      SendWhatsAppMessageResponse,
      SendWhatsAppMessageInput
    >({
      query: ({ id, message }) => ({
        url: `contact-inquiries/${encodeURIComponent(id)}/whatsapp`,
        method: "POST",
        body: { message },
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "ContactInquiries", id: `WHATSAPP-${id}` },
      ],
    }),
  }),
});

export const {
  useGetLeadsQuery,
  useGetLeadByIdQuery,
  useUpdateLeadStatusMutation,
  useSendLeadReplyMutation,
  useGetWhatsAppHistoryQuery,
  useSendWhatsAppMessageMutation,
} = leadsApi;
