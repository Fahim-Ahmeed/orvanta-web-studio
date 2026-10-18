"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";
import type { SiteLink, SiteSettings } from "@/lib/types";

function getLinkHref(
  link: SiteLink,
  currentSlug: string,
  homepageSlug: string,
): string {
  if (link.type === "external") return link.target;

  if (link.type === "page") {
    return link.target === "home" || link.target === homepageSlug
      ? "/"
      : `/${link.target}`;
  }

  const targetPageSlug = link.pageSlug || homepageSlug;
  const section = `#${encodeURIComponent(link.target)}`;

  if (currentSlug === targetPageSlug) return section;

  const targetPath =
    targetPageSlug === homepageSlug ? "/" : `/${targetPageSlug}`;

  return `${targetPath}${section}`;
}

const iconPaths: Record<string, string> = {
  // General navigation
  home: "M3 10.5 12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7",
  menu: "M4 7h16M4 12h16M4 17h16",
  user: "M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 8v6M23 11h-6",

  // About and company
  about: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0",
  info: "M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  building:
    "M3 21h18M5 21V5l7-3 7 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4",

  // Projects and portfolio
  projects: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  project: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  briefcase: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  portfolio: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  folder: "M3 5h7l2 2h9v12H3z",

  // Services and process
  services: "M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6zM9 12l2 2 4-4",
  service: "M14 6l4 4M4 20l5-1 10-10-4-4L5 15z",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM19 13.5l2-1.5-2-1.5-.5-2.2-2.5-.5L15 5l-3 1-3-1-1 2.8-2.5.5L5 10.5 3 12l2 1.5.5 2.2 2.5.5L9 19l3-1 3 1 1-2.8 2.5-.5.5-2.2Z",
  process: "M4 5h6v6H4zM14 13h6v6h-6zM10 8h4v8M12 16h2M14 8h6",
  workflow: "M4 4h6v6H4zM14 14h6v6h-6zM10 7h4a2 2 0 0 1 2 2v5",

  // Skills and experience
  skills:
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  skill:
    "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  experience: "M12 8v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  education: "M2 10l10-5 10 5-10 5zM6 12v5c4 3 8 3 12 0v-5M22 10v6",
  certificate: "M6 3h12v18l-6-4-6 4zM9 8h6M9 11h6",

  // Testimonials and reviews
  testimonials:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",
  testimonial:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",
  reviews:
    "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",

  // FAQ and communication
  faq: "M9.5 9a2.5 2.5 0 1 1 4.2 1.8C12.5 12 12 12.5 12 14M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  help: "M12 18h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  contact: "M3 5h18v14H3zM3 6l9 7 9-7",
  phone: "M5 3h14v18H5zM9 18h6",
  message:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",

  // Statistics and highlights
  statistics: "M3 3v18h18M7 14l4-4 4 3 6-7",
  stats: "M3 3v18h18M7 14l4-4 4 3 6-7",
  chart: "M3 3v18h18M7 14l4-4 4 3 6-7",
  highlights:
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  analytics: "M4 19V5M4 19h16M8 15l4-5 3 3 5-7",

  // Hero and CTA
  hero: "M12 3v18M3 12h18M5 5l14 14M19 5 5 19",
  rocket:
    "M4.5 16.5c-1.5 1.5-2 4.5-2 4.5s3-.5 4.5-2M15 5l4 4M9 15l-3-3 9-9c2-1 5-1 7-1 0 2 0 5-1 7z",
  cta: "M5 12h14M13 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",

  // Other
  layers: "m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  globe:
    "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20",
  calendar: "M4 4h16v17H4zM8 2v4M16 2v4M4 9h16",
  clock: "M12 8v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
};

function NavigationIcon({ link }: { link: SiteLink }) {
  if (link.iconUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <Image
        src={link.iconUrl}
        alt=""
        aria-hidden="true"
        className="size-4 shrink-0 object-contain"
      />
    );
  }

  const iconName = (link.icon ?? "").trim().toLowerCase();
  const path = iconPaths[iconName];

  if (!path) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      <path d={path} />
    </svg>
  );
}

function NavigationLink({
  link,
  currentSlug,
  homepageSlug,
  active,
  onNavigate,
}: {
  link: SiteLink;
  currentSlug: string;
  homepageSlug: string;
  active: boolean;
  onNavigate: () => void;
}) {
  const href = getLinkHref(link, currentSlug, homepageSlug);
  const newTab = link.openInNewTab || link.type === "external";

  const className = [
    "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200",
    active
      ? "bg-[var(--site-primary)]/10 text-[var(--site-primary)] font-semibold"
      : "text-[var(--site-foreground)] hover:bg-[var(--site-surface)] hover:text-[var(--site-primary)]",
  ].join(" ");

  const content = (
    <>
      <NavigationIcon link={link} />
      <span>{link.label}</span>
    </>
  );

  if (link.type === "external") {
    return (
      <a
        href={href}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
        className={className}
        onClick={onNavigate}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      className={className}
      aria-current={active ? "location" : undefined}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

export function SiteNavbar({
  settings,
  currentSlug,
  homepageSlug,
}: {
  settings: SiteSettings["navigation"];
  currentSlug: string;
  homepageSlug: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  const items = [...settings.items]
    .filter((item) => item.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const currentPageSectionLinks = items.filter(
    (item) =>
      item.type === "section" &&
      (item.pageSlug || homepageSlug) === currentSlug,
  );

  const sectionTargets = currentPageSectionLinks
    .map((item) => item.target)
    .filter(Boolean)
    .join("|");

  useEffect(() => {
    if (!sectionTargets) return;

    const sectionIds = sectionTargets.split("|");

    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visibleSections[0]) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-100px 0px -60% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [currentSlug, sectionTargets]);

  if (!settings.visible) return null;

  const closeMenu = () => setMenuOpen(false);

  const handleNavigate = (link: SiteLink) => {
    if (
      link.type === "section" &&
      (link.pageSlug || homepageSlug) === currentSlug
    ) {
      setActiveSection(link.target);
    }

    closeMenu();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--site-border)] bg-[var(--site-background)]/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-[var(--site-container-width)] items-center justify-between gap-4 px-5 py-3"
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="flex min-w-0 items-center gap-3 text-xl font-bold tracking-tight"
        >
          {settings.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={settings.brandName || "Brand"}
              className="max-h-10 max-w-40 object-contain"
            />
          ) : (
            <span className="truncate">{settings.brandName || "Orvanta"}</span>
          )}
        </Link>

        {items.length > 0 && (
          <>
            <div className="hidden items-center gap-1 md:flex">
              {items.map((link) => (
                <NavigationLink
                  key={link.id}
                  link={link}
                  currentSlug={currentSlug}
                  homepageSlug={homepageSlug}
                  active={
                    link.type === "section" &&
                    (link.pageSlug || homepageSlug) === currentSlug &&
                    activeSection === link.target
                  }
                  onNavigate={() => handleNavigate(link)}
                />
              ))}
            </div>

            <button
              type="button"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-site-navigation"
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-[var(--site-border)] text-[var(--site-foreground)] transition-colors hover:bg-[var(--site-surface)] md:hidden"
            >
              {menuOpen ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-5"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="size-5"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </>
        )}
      </nav>

      {items.length > 0 && menuOpen && (
        <div
          id="mobile-site-navigation"
          className="border-t border-[var(--site-border)] px-5 py-3 md:hidden"
        >
          <div className="mx-auto grid max-w-[var(--site-container-width)] gap-1">
            {items.map((link) => (
              <NavigationLink
                key={link.id}
                link={link}
                currentSlug={currentSlug}
                homepageSlug={homepageSlug}
                active={
                  link.type === "section" &&
                  (link.pageSlug || homepageSlug) === currentSlug &&
                  activeSection === link.target
                }
                onNavigate={() => handleNavigate(link)}
              />
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
