import { notFound } from "next/navigation";
import Link from "next/link";

import { PublicApiError } from "@/lib/api";
import { getPublishedContent } from "@/lib/content-data";
import { getPublishedDesignSettings, getPublishedPage } from "@/lib/site-data";
import type { SiteLink, SiteSettings } from "@/lib/types";

import { SectionRenderer } from "@/components/page-builder/section-renderer";
import { SiteTheme } from "@/components/site-theme";

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  homepageSlug: "hero",
  navigation: {
    brandName: "Orvanta",
    logoUrl: "",
    visible: true,
    items: [
      {
        id: "services",
        label: "Services",
        type: "section",
        target: "services",
        visible: true,
        displayOrder: 0,
        openInNewTab: false,
      },
      {
        id: "projects",
        label: "Projects",
        type: "section",
        target: "projects",
        visible: true,
        displayOrder: 1,
        openInNewTab: false,
      },
      {
        id: "about",
        label: "About",
        type: "section",
        target: "about",
        visible: true,
        displayOrder: 2,
        openInNewTab: false,
      },
      {
        id: "contact",
        label: "Contact",
        type: "section",
        target: "contact",
        visible: true,
        displayOrder: 3,
        openInNewTab: false,
      },
    ],
  },
  footer: {
    visible: true,
    description: "",
    copyrightText: "© {year} Orvanta. All rights reserved.",
    columns: [],
    socialLinks: [],
  },
};

function getLinkHref(
  link: SiteLink,
  currentSlug: string,
  homepageSlug: string,
): string {
  if (link.type === "external") {
    return link.target;
  }

  if (link.type === "page") {
    return link.target === "home" || link.target === homepageSlug
      ? "/"
      : `/${link.target}`;
  }

  // Legacy section links without pageSlug continue targeting the homepage.
  const targetPageSlug = link.pageSlug || homepageSlug;
  const section = `#${encodeURIComponent(link.target)}`;

  // Same-page section navigation.
  if (currentSlug === targetPageSlug) {
    return section;
  }

  // Homepage section or a section on another published page.
  const targetPath =
    targetPageSlug === homepageSlug ? "/" : `/${targetPageSlug}`;

  return `${targetPath}${section}`;
}

function SiteLinkElement({
  link,
  currentSlug,
  homepageSlug,
}: {
  link: SiteLink;
  currentSlug: string;
  homepageSlug: string;
}) {
  const href = getLinkHref(link, currentSlug, homepageSlug);
  const newTab = link.openInNewTab || link.type === "external";
  const className = "transition-opacity hover:opacity-70";

  if (link.type === "external") {
    return (
      <a
        href={href}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
        className={className}
      >
        {link.label}
      </a>
    );
  }

  return (
    <Link
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      className={className}
    >
      {link.label}
    </Link>
  );
}

function SiteNavbar({
  settings,
  currentSlug,
  homepageSlug,
}: {
  settings: SiteSettings["navigation"];
  currentSlug: string;
  homepageSlug: string;
}) {
  if (!settings.visible) return null;

  const items = [...settings.items]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <header className="border-b border-[var(--site-border)]">
      <nav className="mx-auto flex max-w-[var(--site-container-width)] items-center justify-between gap-4 px-5 py-5">
        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-bold tracking-tight"
        >
          {settings.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={settings.brandName || "Brand"}
              className="max-h-10 max-w-40 object-contain"
            />
          ) : (
            settings.brandName || "Orvanta"
          )}
        </Link>

        {items.length > 0 ? (
          <div className="flex flex-wrap gap-5 text-sm font-medium">
            {items.map((link) => (
              <SiteLinkElement
                key={link.id}
                link={link}
                currentSlug={currentSlug}
                homepageSlug={homepageSlug}
              />
            ))}
          </div>
        ) : null}
      </nav>
    </header>
  );
}

function SiteFooter({
  settings,
  currentSlug,
  homepageSlug,
}: {
  settings: SiteSettings["footer"];
  currentSlug: string;
  homepageSlug: string;
}) {
  if (!settings.visible) return null;

  const columns = [...settings.columns]
    .filter((column) => column.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const socialLinks = [...settings.socialLinks]
    .filter((link) => link.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const copyright = settings.copyrightText.replace(
    /\{year\}/g,
    String(new Date().getFullYear()),
  );

  return (
    <footer className="border-t border-[var(--site-border)] px-5 py-8 text-sm text-[var(--site-muted)]">
      <div className="mx-auto grid max-w-[var(--site-container-width)] gap-8">
        {settings.description ? (
          <p className="max-w-2xl whitespace-pre-line leading-7">
            {settings.description}
          </p>
        ) : null}

        {columns.length > 0 ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columns.map((column) => {
              const links = [...column.links]
                .filter((link) => link.visible)
                .sort((a, b) => a.displayOrder - b.displayOrder);

              return (
                <section key={column.id} className="grid content-start gap-3">
                  <h2 className="font-semibold text-[var(--site-foreground)]">
                    {column.title}
                  </h2>

                  {links.map((link) => (
                    <SiteLinkElement
                      key={link.id}
                      link={link}
                      currentSlug={currentSlug}
                      homepageSlug={homepageSlug}
                    />
                  ))}
                </section>
              );
            })}
          </div>
        ) : null}

        {socialLinks.length > 0 ? (
          <nav aria-label="Social links" className="flex flex-wrap gap-5">
            {socialLinks.map((link) => (
              <SiteLinkElement
                key={link.id}
                link={link}
                currentSlug={currentSlug}
                homepageSlug={homepageSlug}
              />
            ))}
          </nav>
        ) : null}

        {copyright ? (
          <p className="border-t border-[var(--site-border)] pt-5">
            {copyright}
          </p>
        ) : null}
      </div>
    </footer>
  );
}

export async function SitePage({ slug }: { slug: string }) {
  const page = await getPublishedPage(slug);

  if (!page) notFound();

  let designSettings = null;

  try {
    designSettings = await getPublishedDesignSettings();
  } catch (error) {
    // Preserve page rendering if the design-settings endpoint is unavailable.
    if (!(error instanceof PublicApiError)) throw error;
  }

  const tokens = designSettings?.settings ?? null;
  const siteSettings = designSettings?.siteSettings ?? DEFAULT_SITE_SETTINGS;
  const homepageSlug = siteSettings.homepageSlug || "hero";

  const content = await getPublishedContent();

  return (
    <SiteTheme tokens={tokens}>
      <SiteNavbar
        settings={siteSettings.navigation}
        currentSlug={page.slug}
        homepageSlug={homepageSlug}
      />

      <main>
        <SectionRenderer sections={page.sections} content={content} />
      </main>

      <SiteFooter
        settings={siteSettings.footer}
        currentSlug={page.slug}
        homepageSlug={homepageSlug}
      />
    </SiteTheme>
  );
}
