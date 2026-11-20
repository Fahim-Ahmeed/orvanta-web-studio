import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/lib/site-data";
import { SitePage } from "@/components/site-page";

export const instant = false;

interface PublishedRouteProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PublishedRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPage(slug);

  if (!page) {
    return {
      title: "Page Not Found | Orvanta",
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

export default async function PublishedRoute({ params }: PublishedRouteProps) {
  const { slug } = await params;

  if (slug === "home") notFound();

  return <SitePage slug={slug} />;
}
