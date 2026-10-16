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
    return { title: "Page Not Found | Orvanta" };
  }

  return {
    title: `${page.title} | Orvanta`,
    description: `Explore ${page.title} on Orvanta.`,
  };
}

export default async function PublishedRoute({
  params,
}: PublishedRouteProps) {
  const { slug } = await params;

  if (slug === "home") notFound();

  return <SitePage slug={slug} />;
}

