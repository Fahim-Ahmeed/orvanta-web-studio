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
  home: "M3 10.5 12 3l9 7.5M5 9v12h14V9M9 21v-7h6v7",
  menu: "M4 7h16M4 12h16M4 17h16",
  user: "M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M20 8v6M23 11h-6",
  about: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0",
  info: "M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  building:
    "M3 21h18M5 21V5l7-3 7 3v16M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4",
  projects: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  project: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  briefcase: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  portfolio: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
  folder: "M3 5h7l2 2h9v12H3z",
  services: "M12 2 4 6v6c0 5 3.5 8 8 10 4.5-2 8-5 8-10V6zM9 12l2 2 4-4",
  service: "M14 6l4 4M4 20l5-1 10-10-4-4L5 15z",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM19 13.5l2-1.5-2-1.5-.5-2.2-2.5-.5L15 5l-3 1-3-1-1 2.8-2.5.5L5 10.5 3 12l2 1.5.5 2.2 2.5.5L9 19l3-1 3 1 1-2.8 2.5-.5.5-2.2Z",
  process: "M4 5h6v6H4zM14 13h6v6h-6zM10 8h4v8M12 16h2M14 8h6",
  workflow: "M4 4h6v6H4zM14 14h6v6h-6zM10 7h4a2 2 0 0 1 2 2v5",
  skills:
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  skill:
    "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  experience: "M12 8v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  education: "M2 10l10-5 10 5-10 5zM6 12v5c4 3 8 3 12 0v-5M22 10v6",
  certificate: "M6 3h12v18l-6-4-6 4zM9 8h6M9 11h6",
  testimonials:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",
  testimonial:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",
  reviews:
    "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  faq: "M9.5 9a2.5 2.5 0 1 1 4.2 1.8C12.5 12 12 12.5 12 14M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  help: "M12 18h.01M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  contact: "M3 5h18v14H3zM3 6l9 7 9-7",
  phone: "M5 3h14v18H5zM9 18h6",
  message:
    "M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.8L3 21l1.8-4.5A8 8 0 1 1 21 11.5Z",
  statistics: "M3 3v18h18M7 14l4-4 4 3 6-7",
  stats: "M3 3v18h18M7 14l4-4 4 3 6-7",
  chart: "M3 3v18h18M7 14l4-4 4 3 6-7",
  highlights:
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  analytics: "M4 19V5M4 19h16M8 15l4-5 3 3 5-7",
  hero: "M12 3v18M3 12h18M5 5l14 14M19 5 5 19",
  rocket:
    "M4.5 16.5c-1.5 1.5-2 4.5-2 4.5s3-.5 4.5-2M15 5l4 4M9 15l-3-3 9-9c2-1 5-1 7-1 0 2 0 5-1 7z",
  cta: "M5 12h14M13 6l6 6-6 6",
  arrow: "M5 12h14M13 6l6 6-6 6",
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
        width={16}
        height={16}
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
    "flex min-w-0 items-center gap-2 rounded-full px-4 py-3 text-sm font-medium",
    "transition-colors duration-200",
    active
      ? "bg-cyan-400/15 text-cyan-300"
      : "text-slate-300 hover:bg-white/5 hover:text-white",
  ].join(" ");

  const content = (
    <>
      <NavigationIcon link={link} />
      <span className="min-w-0 break-words">{link.label}</span>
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

    const sections = sectionTargets
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible[0]) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [currentSlug, sectionTargets]);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.matchMedia("(min-width: 1280px)").matches) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, []);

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

  const isActive = (link: SiteLink) =>
    link.type === "section" &&
    (link.pageSlug || homepageSlug) === currentSlug &&
    activeSection === link.target;

  const ctaLink =
    items.find((item) =>
      /get started|contact|consultation|start a project/i.test(item.label),
    ) ?? items.find((item) => item.type === "external");

  const ctaHref = ctaLink
    ? getLinkHref(ctaLink, currentSlug, homepageSlug)
    : "/#contact";

  const ctaIsExternal = ctaLink?.type === "external" || ctaLink?.openInNewTab;

  const brand = settings.brandName || "Orvanta";
  const tagline = settings.tagline?.trim() ?? "";

  const cta = (
    <a
      href={ctaHref}
      target={ctaIsExternal ? "_blank" : undefined}
      rel={ctaIsExternal ? "noopener noreferrer" : undefined}
      onClick={() => ctaLink && handleNavigate(ctaLink)}
      className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-3 text-center text-sm font-bold text-white transition hover:border-cyan-300/60 hover:bg-cyan-400/20"
    >
      <span>{ctaLink?.label || "Get Started"}</span>
      <span aria-hidden="true" className="text-lg text-cyan-300">
        →
      </span>
    </a>
  );

  return (
    <header className="sticky top-0 z-50 w-full max-w-full border-b border-white/5 bg-[#080d14]/90 px-3 py-3 backdrop-blur-xl sm:px-5 sm:py-4">
      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex min-h-[58px] w-full max-w-[1600px] items-center justify-between gap-3 rounded-full border border-white/[0.07] bg-[#1b2231] px-3 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.18)] sm:min-h-[66px] sm:px-7 lg:px-8"
      >
        <Link
          href="/"
          onClick={closeMenu}
          className="flex min-w-0 shrink items-center gap-2.5"
        >
          {settings.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.logoUrl}
              alt={`${brand} logo`}
              className="max-h-10 max-w-20 object-contain sm:max-w-36"
            />
          ) : (
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-lg font-black text-cyan-300">
              {brand.charAt(0).toUpperCase()}
            </span>
          )}

          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold tracking-wide text-white sm:text-base">
              {brand}
            </span>
            {tagline ? (
              <span className="hidden truncate text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400 sm:block">
                {tagline}
              </span>
            ) : null}
          </span>
        </Link>

        <div className="hidden min-w-0 items-center justify-center gap-0.5 xl:flex">
          {items.map((link) => (
            <NavigationLink
              key={link.id}
              link={link}
              currentSlug={currentSlug}
              homepageSlug={homepageSlug}
              active={isActive(link)}
              onNavigate={() => handleNavigate(link)}
            />
          ))}
        </div>

        <div className="hidden shrink-0 xl:block">
          <a
            href={ctaHref}
            target={ctaIsExternal ? "_blank" : undefined}
            rel={ctaIsExternal ? "noopener noreferrer" : undefined}
            onClick={() => ctaLink && handleNavigate(ctaLink)}
            className="inline-flex items-center gap-3 rounded-full border border-cyan-300/30 bg-cyan-400/10 py-1.5 pl-4 pr-1.5 text-sm font-semibold text-white transition hover:border-cyan-300/60 hover:bg-cyan-400/20"
          >
            Get Started
            <span className="flex size-8 items-center justify-center rounded-full bg-cyan-400 text-lg text-slate-950">
              →
            </span>
          </a>
        </div>

        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-site-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-white transition hover:bg-white/10 xl:hidden"
        >
          {menuOpen ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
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
              strokeWidth="1.8"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {menuOpen ? (
        <div
          id="mobile-site-navigation"
          className="fixed inset-0 z-[60] flex h-[100dvh] max-h-[100dvh] w-full max-w-full flex-col overflow-hidden bg-[#080d14] text-white xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <Link
              href="/"
              onClick={closeMenu}
              className="flex min-w-0 items-center gap-3"
            >
              {settings.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logoUrl}
                  alt={`${brand} logo`}
                  className="max-h-9 max-w-16 object-contain"
                />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-lg font-black text-cyan-300">
                  {brand.charAt(0).toUpperCase()}
                </span>
              )}

              <span className="min-w-0">
                <span className="block truncate text-sm font-bold tracking-wide text-white">
                  {brand}
                </span>
                {tagline ? (
                  <span className="block truncate text-[9px] uppercase tracking-wider text-slate-400">
                    {tagline}
                  </span>
                ) : null}
              </span>
            </Link>

            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMenu}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="size-5"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8">
            <div className="mx-auto grid w-full max-w-xl gap-1">
              {items.map((link) => (
                <NavigationLink
                  key={link.id}
                  link={link}
                  currentSlug={currentSlug}
                  homepageSlug={homepageSlug}
                  active={isActive(link)}
                  onNavigate={() => handleNavigate(link)}
                />
              ))}
            </div>
          </div>

          <div className="shrink-0 border-t border-white/[0.07] p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6">
            <div className="mx-auto w-full max-w-xl rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#151c27] to-[#10151e] p-4 sm:p-5">
              <h2 className="text-base font-bold text-white sm:text-lg">
                Start a Project
              </h2>
              <p className="mt-1.5 text-xs leading-5 text-slate-400 sm:text-sm sm:leading-6">
                Let&apos;s build something extraordinary and grow your business
                together.
              </p>
              <div className="mt-3">{cta}</div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
