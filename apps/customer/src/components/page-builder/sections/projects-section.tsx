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
}: {
  item: ContentItem;
  featured?: boolean;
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
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] transition-all duration-300 hover:-translate-y-1 hover:border-[var(--site-primary)]/40 hover:shadow-xl hover:shadow-black/5 motion-reduce:transform-none motion-reduce:transition-none ${
        featured && thumbnailUrl ? "md:grid md:grid-cols-2" : ""
      }`}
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

export function ProjectsSection({
  items,
  variant,
  columns = 3,
}: ProjectsSectionProps) {
  if (items.length === 0) return null;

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
