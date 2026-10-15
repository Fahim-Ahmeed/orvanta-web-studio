
import { baseApi } from "@/lib/baseApi";

export interface DesignTokens {
  typography: {
    bodyFont: "geist" | "inter" | "system";
    headingFont: "geist" | "inter" | "system";
    baseFontSize: number;
    headingScale: number;
    lineHeight: number;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    foreground: string;
    muted: string;
    border: string;
  };
  spacing: {
    sectionY: number;
    sectionGap: number;
    contentGap: number;
    containerMaxWidth: number;
  };
}

export interface PublishedDesignSnapshot {
  settings: DesignTokens;
  version: number;
  publishedAt: string;
}

export interface DesignSettings {
  _id: string;
  singletonKey: string;
  status: "draft" | "published";
  draftSettings: DesignTokens;
  publishedSnapshot: PublishedDesignSnapshot | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DesignSettingsResponse {
  success: boolean;
  message?: string;
  data: DesignSettings;
}

export const designSettingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDesignSettings: builder.query<DesignSettingsResponse, void>({
      query: () => "design-settings",
      providesTags: [{ type: "DesignSettings", id: "SINGLETON" }],
    }),

    updateDesignSettingsDraft: builder.mutation<
      DesignSettingsResponse,
      DesignTokens
    >({
      query: (body) => ({
        url: "design-settings",
        method: "PUT",
        body,
      }),
      invalidatesTags: [{ type: "DesignSettings", id: "SINGLETON" }],
    }),

    publishDesignSettings: builder.mutation<
      DesignSettingsResponse,
      void
    >({
      query: () => ({
        url: "design-settings/publish",
        method: "POST",
      }),
      invalidatesTags: [{ type: "DesignSettings", id: "SINGLETON" }],
    }),

    unpublishDesignSettings: builder.mutation<
      DesignSettingsResponse,
      void
    >({
      query: () => ({
        url: "design-settings/unpublish",
        method: "POST",
      }),
      invalidatesTags: [{ type: "DesignSettings", id: "SINGLETON" }],
    }),
  }),
});

export const {
  useGetDesignSettingsQuery,
  useUpdateDesignSettingsDraftMutation,
  usePublishDesignSettingsMutation,
  useUnpublishDesignSettingsMutation,
} = designSettingsApi;
