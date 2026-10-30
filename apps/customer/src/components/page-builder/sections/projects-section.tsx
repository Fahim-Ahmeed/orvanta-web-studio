"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UIEvent } from "react";
import type { ContentItem } from "@/lib/content-data";
import Image from "next/image";

interface ProjectsSectionProps {
  items: ContentItem[];
  variant: string;
  columns?: number;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function getProjectKey(item: ContentItem, index: number): string {
  return (
    readText(item, "_id") ||
    readText(item, "id") ||
    readText(item, "slug") ||
    `project-${index}`
  );
}

function getColumnClass(columns: number): string {
  switch (Math.min(4, Math.max(1, Math.floor(columns)))) {
    case 1:
      return "grid-cols-1";
    case 2:
      return "grid-cols-1 sm:grid-cols-2";
    case 4:
      return "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4";
    default:
      return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
  }
}

function ProjectImage({
  thumbnailUrl,
  title,
  featured,
}: {
  thumbnailUrl: string;
  title: string;
  featured: boolean;
}) {
  return (
    <div
      className={`relative isolate overflow-hidden bg-[var(--site-background)] ${
        featured
          ? "aspect-[16/10] md:aspect-auto md:min-h-[22rem]"
          : "aspect-[16/10]"
      }`}
    >
      {thumbnailUrl ? (
        <Image
          src={thumbnailUrl}
          alt={title ? `${title} project preview` : "Project preview"}
          fill
          sizes={
            featured
              ? "(max-width: 768px) 100vw, 50vw"
              : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          }
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none motion-reduce:transition-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--site-surface)] via-[var(--site-background)] to-[var(--site-primary)]/10"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            className="size-14 text-[var(--site-muted)] opacity-60"
          >
            <rect x="3" y="3" width="18" height="18" rx="3" />
            <path d="m3 16 5-5 4 4 3-3 6 6" />
            <circle cx="15.5" cy="8.5" r="1.5" />
          </svg>
        </div>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent"
      />
    </div>
  );
}

function ProjectCard({
  item,
  featured = false,
  active = false,
}: {
  item: ContentItem;
  featured?: boolean;
  active?: boolean;
}) {
  const title = readText(item, "title") || "Project";
  const description = readText(item, "description");
  const category = readText(item, "category");
  const client = readText(item, "client");
  const thumbnailUrl = readText(item, "thumbnailUrl");
  const projectUrl = readText(item, "projectUrl");

  const safeExternalUrl = (() => {
    try {
      const parsed = new URL(projectUrl);

      return parsed.protocol === "https:" || parsed.protocol === "http:"
        ? parsed.href
        : null;
    } catch {
      return null;
    }
  })();

  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-[var(--site-surface)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 motion-reduce:transform-none motion-reduce:transition-none ${
        active
          ? "border-[var(--site-primary)] ring-2 ring-[var(--site-primary)]/25"
          : "border-[var(--site-border)] hover:border-[var(--site-primary)]/40"
      } ${featured && thumbnailUrl ? "md:grid md:grid-cols-2" : ""}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-[var(--site-primary)] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
      />

      <ProjectImage
        thumbnailUrl={thumbnailUrl}
        title={title}
        featured={featured}
      />

      <div
        className={`flex min-w-0 flex-1 flex-col p-5 sm:p-6 ${
          featured ? "md:p-8" : ""
        }`}
      >
        {category ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--site-primary)]">
            {category}
          </p>
        ) : null}

        <h3 className="mt-2 break-words text-lg font-semibold leading-7 tracking-tight text-[var(--site-foreground)] sm:text-xl">
          {title}
        </h3>

        {client ? (
          <p className="mt-2 text-sm text-[var(--site-muted)]">
            <span className="font-medium text-[var(--site-foreground)]">
              Client:
            </span>{" "}
            {client}
          </p>
        ) : null}

        {description ? (
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
            {description}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          {safeExternalUrl ? (
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${title} project (opens in a new tab)`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-semibold text-[var(--site-primary)] outline-none transition-colors hover:opacity-75 focus-visible:ring-2 focus-visible:ring-[var(--site-primary)] focus-visible:ring-offset-2"
            >
              View project
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              >
                <path d="M7 17 17 7M8 7h9v9" />
              </svg>
            </a>
          ) : (
            <div
              aria-hidden="true"
              className="h-px w-full bg-[var(--site-border)]"
            />
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectCarousel({ items }: { items: ContentItem[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Start at the middle project so both neighboring projects are visible.
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(0, Math.floor((items.length - 1) / 2)),
  );

  const goTo = useCallback(
    (nextIndex: number) => {
      const track = trackRef.current;
      if (!track || items.length === 0) return;

      const safeIndex = (nextIndex + items.length) % items.length;
      const target = track.children.item(safeIndex) as HTMLElement | null;
      if (!target) return;

      setActiveIndex(safeIndex);
      const left = target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
      track.scrollTo({
        left,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    },
    [items.length],
  );

  // Center the initially selected project after the carousel has mounted.
  useEffect(() => {
    goTo(Math.floor((items.length - 1) / 2));
  }, [goTo, items.length]);

  function handleScroll(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    const trackCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const element = child as HTMLElement;
      const center = element.getBoundingClientRect().left + element.clientWidth / 2;
      const distance = Math.abs(trackCenter - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    setActiveIndex((current) => current === closestIndex ? current : closestIndex);
  }

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            goTo(activeIndex + 1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            goTo(activeIndex - 1);
          }
        }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[8%] pb-5 pt-2 outline-none scrollbar-none focus-visible:ring-2 focus-visible:ring-[var(--site-primary)] focus-visible:ring-offset-4 motion-reduce:scroll-auto sm:gap-5 sm:px-[12%] lg:px-[15%]"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, index) => {
          const active = index === activeIndex;
          return (
            <div
              key={getProjectKey(item, index)}
              className={`w-[84%] shrink-0 snap-center transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none sm:w-[76%] lg:w-[70%] ${
                active ? "scale-100 opacity-100" : "scale-[0.96] opacity-75"
              }`}
              aria-label={`Project ${index + 1} of ${items.length}`}
              aria-current={active ? "true" : undefined}
            >
              <ProjectCard item={item} active={active} />
            </div>
          );
        })}
      </div>

      {items.length > 1 ? (
        <div className="mt-3 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goTo(activeIndex - 1)}
            aria-label="Previous project"
            className="inline-flex size-11 items-center justify-center rounded-full border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-foreground)] transition-colors hover:border-[var(--site-primary)] hover:text-[var(--site-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-primary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            aria-label="Next project"
            className="inline-flex size-11 items-center justify-center rounded-full border border-[var(--site-border)] bg-[var(--site-surface)] text-[var(--site-foreground)] transition-colors hover:border-[var(--site-primary)] hover:text-[var(--site-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-primary)]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function ProjectsSection({
  items,
  variant,
  columns = 3,
}: ProjectsSectionProps) {
  if (items.length === 0) return null;

  if (variant === "carousel") {
    return <ProjectCarousel items={items} />;
  }

  if (variant === "featured") {
    const [featuredItem, ...remainingItems] = items;

    return (
      <div className="space-y-5 sm:space-y-6">
        <ProjectCard item={featuredItem} featured />

        {remainingItems.length > 0 ? (
          <div
            className={`grid items-stretch gap-4 sm:gap-5 ${getColumnClass(columns)}`}
          >
            {remainingItems.map((item, index) => (
              <ProjectCard key={getProjectKey(item, index + 1)} item={item} />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === "masonry") {
    return (
      <div className="columns-1 gap-4 sm:columns-2 sm:gap-5 xl:columns-3">
        {items.map((item, index) => (
          <div
            key={getProjectKey(item, index)}
            className="mb-4 break-inside-avoid sm:mb-5"
          >
            <ProjectCard item={item} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className={`grid items-stretch gap-4 sm:gap-5 ${getColumnClass(columns)}`}
    >
      {items.map((item, index) => (
        <ProjectCard key={getProjectKey(item, index)} item={item} />
      ))}
    </div>
  );
}
