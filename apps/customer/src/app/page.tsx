import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";
import { getPublishedDesignSettings } from "@/lib/site-data";

export const instant = false;

export const metadata: Metadata = {
  title: "Orvanta",
  description: "Discover Orvanta services, projects and expertise.",
};

export default async function HomePage() {
  const designSettings = await getPublishedDesignSettings();
  const homepageSlug = designSettings?.siteSettings?.homepageSlug ?? "hero";

  return <SitePage slug={homepageSlug} />;
}
