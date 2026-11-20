import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { getPublishedDesignSettings } from "@/lib/site-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  "use cache";

  cacheLife({
    stale: 60,
    revalidate: 60,
    expire: 3600,
  });

  const defaultMetadata: Metadata = {
    metadataBase: new URL("https://www.orvantabd.com"),
    title: {
      default: "Orvanta | Web Design & Development",
      template: "%s | Orvanta",
    },
    description:
      "Professional website design and development services in Bangladesh.",
  };

  try {
    const published = await getPublishedDesignSettings();
    const faviconUrl = published?.siteSettings?.faviconUrl?.trim();

    if (!faviconUrl) {
      return defaultMetadata;
    }

    return {
      ...defaultMetadata,
      icons: {
        icon: faviconUrl,
      },
    };
  } catch {
    return defaultMetadata;
  }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
