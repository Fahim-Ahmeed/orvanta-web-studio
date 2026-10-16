import type { Metadata } from "next";
import { SitePage } from "@/components/site-page";

export const instant = false;

export const metadata: Metadata = {
  title: "Orvanta",
  description: "Discover Orvanta services, projects and expertise.",
};

export default function HomePage() {
  return <SitePage slug="hero" />;
}
