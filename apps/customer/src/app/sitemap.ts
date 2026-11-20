
import type { MetadataRoute } from "next";

import { fetchPublicApi } from "@/lib/api";
import { getPublishedDesignSettings } from "@/lib/site-data";

const SITE_URL = "https://www.orvantabd.com";

interface SitemapPage {
  slug: string;
  publishedAt: string;
  seo?: {
    noIndex?: boolean;
    canonicalUrl?: string;
  };
}

interface SitemapPagesResponse {
  success: true;
  data: SitemapPage[];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [response, designSettings] = await Promise.all([
    fetchPublicApi<SitemapPagesResponse>("/api/pages/public"),
    getPublishedDesignSettings(),
  ]);

  const homepageSlug =
    designSettings?.siteSettings?.homepageSlug ?? "hero";

  const pages = response.data.filter(
    (page) =>
      !page.seo?.noIndex &&
      page.slug &&
      page.publishedAt,
  );

  const sitemapEntries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    const isHomepage = page.slug === homepageSlug;

    const defaultUrl = isHomepage
      ? SITE_URL
      : `${SITE_URL}/${page.slug}`;

    const canonicalUrl = page.seo?.canonicalUrl?.trim();

    let pageUrl = defaultUrl;

    if (canonicalUrl) {
      try {
        const parsedCanonical = new URL(canonicalUrl);

        // Only include canonical URLs belonging to this website.
        if (parsedCanonical.origin === SITE_URL) {
          pageUrl = parsedCanonical.toString();
        }
      } catch {
        // Ignore invalid canonical URLs and use the default URL.
      }
    }

    sitemapEntries.push({
      url: pageUrl,
      lastModified: new Date(page.publishedAt),
      changeFrequency: "monthly",
      priority: isHomepage ? 1 : 0.8,
    });
  }

  return sitemapEntries;
}
