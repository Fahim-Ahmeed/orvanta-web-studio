import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";
import { getPublishedDesignSettings, getPublishedPage } from "@/lib/site-data";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const designSettings = await getPublishedDesignSettings();
  const homepageSlug = designSettings?.siteSettings?.homepageSlug ?? "hero";

  const page = await getPublishedPage(homepageSlug);

  if (!page) {
    return {
      title: "Orvanta | Web Design & Development",
      description:
        "Discover professional website design and development services by Orvanta.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const seo = page.seo ?? {};

  const metaTitle = seo.metaTitle?.trim() || `${page.title} | Orvanta`;

  const metaDescription =
    seo.metaDescription?.trim() || `Explore ${page.title} on Orvanta.`;

  const ogTitle = seo.ogTitle?.trim() || metaTitle;
  const ogDescription = seo.ogDescription?.trim() || metaDescription;

  const ogImage = seo.ogImage?.trim();
  const canonicalUrl = seo.canonicalUrl?.trim();

  return {
    title: metaTitle,
    description: metaDescription,

    ...(canonicalUrl
      ? {
          alternates: {
            canonical: canonicalUrl,
          },
        }
      : {}),

    ...(seo.noIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),

    openGraph: {
      title: ogTitle,
      description: ogDescription,
      type: "website",
      siteName: "Orvanta",
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },

    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function HomePage() {
  const designSettings = await getPublishedDesignSettings();
  const homepageSlug = designSettings?.siteSettings?.homepageSlug ?? "hero";

  return <SitePage slug={homepageSlug} />;
}
