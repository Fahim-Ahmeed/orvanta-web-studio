export type SectionType =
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

export interface PageSection {
  id: string;
  type: SectionType;
  enabled: boolean;
  displayOrder: number;
  variant: string;
  animationPreset: string;
  settings: Record<string, unknown>;
}
export interface PageSEO {
  metaTitle?: string;
  metaDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}
export interface PublishedPage {
  title: string;
  slug: string;
  sections: PageSection[];
  seo?: PageSEO;
  version: number;
  publishedAt: string;
}

export interface PublishedPageResponse {
  success: true;
  data: PublishedPage;
}

export interface DesignTokens {
  typography: {
    bodyFont: string;
    headingFont: string;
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


export interface PublishedDesignSettings {
  settings: DesignTokens;
  siteSettings?: SiteSettings;
  version: number;
  publishedAt: string;
}

export interface PublishedDesignSettingsResponse {
  success: true;
  data: PublishedDesignSettings;
}

export interface PublicListResponse {
  success: true;
  [key: string]: unknown;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
