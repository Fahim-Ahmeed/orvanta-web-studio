
import { baseApi } from "@/lib/baseApi";

export type PageStatus = "draft" | "published";

// Page SEO configuration
export interface PageSEO {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
}

export const DEFAULT_PAGE_SEO: PageSEO = {
  metaTitle: "",
  metaDescription: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  noIndex: false,
};

export interface PageSection {
  id: string;
  type:
    | "hero"
    | "highlights"
    | "about"
    | "services"
    | "skills"
    | "projects"
    | "process"
    | "experience"
    | "testimonials"
    | "faq"
    | "statistics"
    | "clients-partners"
    | "contact"
    | "cta";
  enabled: boolean;
  displayOrder: number;
  variant: string;
  animationPreset: string;
  settings: Record<string, unknown>;
}

export interface PublishedPageSnapshot {
  title: string;
  slug: string;
  sections: PageSection[];
  seo: PageSEO;
  version: number;
  publishedAt: string;
}

export interface Page {
  _id: string;
  title: string;
  slug: string;
  status: PageStatus;
  draftSections: PageSection[];
  draftSEO: PageSEO;
  publishedSnapshot: PublishedPageSnapshot | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageListResponse {
  success: boolean;
  items: Page[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PageResponse {
  success: boolean;
  message?: string;
  data: Page;
}

export interface PageInput {
  title: string;
  slug: string;
  status?: PageStatus;
  sections: PageSection[];
  seo?: PageSEO;
}

export interface PageListParams {
  page?: number;
  limit?: number;
  status?: PageStatus;
}

export const pagesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPages: builder.query<PageListResponse, PageListParams | void>({
      query: (params) => ({
        url: "/pages",
        method: "GET",
        params: params ?? undefined,
      }),
      providesTags: (result) => [
        { type: "Pages", id: "LIST" },
        ...(result?.items ?? []).map((page) => ({
          type: "Pages" as const,
          id: page._id,
        })),
      ],
    }),

    getPageById: builder.query<PageResponse, string>({
      query: (id) => `pages/${id}`,
      providesTags: (_result, _error, id) => [
        { type: "Pages", id },
      ],
    }),

    createPage: builder.mutation<PageResponse, PageInput>({
      query: (body) => ({
        url: "pages",
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "Pages", id: "LIST" }],
    }),

    updatePageDraft: builder.mutation<
      PageResponse,
      { id: string; body: PageInput }
    >({
      query: ({ id, body }) => ({
        url: `pages/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: "Pages", id },
        { type: "Pages", id: "LIST" },
      ],
    }),

    publishPage: builder.mutation<PageResponse, string>({
      query: (id) => ({
        url: `pages/${id}/publish`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Pages", id },
        { type: "Pages", id: "LIST" },
      ],
    }),

    unpublishPage: builder.mutation<PageResponse, string>({
      query: (id) => ({
        url: `pages/${id}/unpublish`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: "Pages", id },
        { type: "Pages", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetPagesQuery,
  useGetPageByIdQuery,
  useCreatePageMutation,
  useUpdatePageDraftMutation,
  usePublishPageMutation,
  useUnpublishPageMutation,
} = pagesApi;
