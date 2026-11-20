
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

export type SiteLinkType = "section" | "page" | "external";

export interface SiteLink {
  id: string;
  label: string;
  icon?: string;
  iconUrl?: string;
  type: SiteLinkType;
  target: string;
  pageSlug?: string;
  visible: boolean;
  displayOrder: number;
  openInNewTab: boolean;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: SiteLink[];
  displayOrder: number;
  visible: boolean;
}

export type ContactChannel =
  | "whatsapp"
  | "phone"
  | "email"
  | "messenger"
  | "custom";

export interface ContactWidgetItem {
  id: string;
  type: ContactChannel;
  label: string;
  target: string;
  visible: boolean;
  displayOrder: number;
}

export interface ContactWidgetSettings {
  enabled: boolean;
  title: string;
  style: "expand";
  scope: "all";
  position: "bottom-right" | "bottom-left";
  items: ContactWidgetItem[];
}


export interface SiteSettings {
  homepageSlug: string;
  faviconUrl?: string;
  navigation: {
  brandName: string;
  tagline?: string;
  logoUrl: string;
  visible: boolean;
  items: SiteLink[];
};
  footer: {
    visible: boolean;
    description: string;
    copyrightText: string;
    columns: FooterColumn[];
    socialLinks: SiteLink[];
  };
  contactWidget: ContactWidgetSettings;
}

export interface PublishedDesignSnapshot {
  settings: DesignTokens;
  siteSettings?: SiteSettings;
  version: number;
  publishedAt: string;
}

export interface DesignSettings {
  _id: string;
  singletonKey: string;
  status: "draft" | "published";
  draftSettings: DesignTokens;
  draftSiteSettings: SiteSettings;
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
      | DesignTokens
      | {
          settings: DesignTokens;
          siteSettings?: SiteSettings;
        }
      | {
          siteSettings: SiteSettings;
        }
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
