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

function ProjectCard({
  item,
  featured = false,
}: {
  item: ContentItem;
  featured?: boolean;
}) {
  const title = readText(item, "title");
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
      className={`group h-full min-w-0 overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] ${
        featured ? "md:grid md:grid-cols-2" : ""
      }`}
    >
      {thumbnailUrl ? (
        <div
          className={`relative overflow-hidden bg-[var(--site-background)] ${
            featured
              ? "aspect-[4/3] md:aspect-auto md:min-h-80"
              : "aspect-[16/10]"
          }`}
        >
          <Image
            src={thumbnailUrl}
            alt={title ? `${title} project` : "Project preview"}
            fill
            sizes={
              featured
                ? "(max-width: 768px) 100vw, 50vw"
                : "(max-width: 768px) 100vw, 33vw"
            }
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      ) : null}

      <div className="flex flex-col p-6">
        {category ? (
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--site-primary)]">
            {category}
          </p>
        ) : null}

        <h3 className="mt-2 text-xl font-semibold tracking-tight">{title}</h3>

        {client ? (
          <p className="mt-2 text-sm text-[var(--site-muted)]">
            Client: {client}
          </p>
        ) : null}

        {description ? (
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
            {description}
          </p>
        ) : null}

        {safeExternalUrl ? (
          <a
            href={safeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[var(--site-primary)]"
          >
            View project
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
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
      <div className="space-y-6">
        <ProjectCard item={featuredItem} featured />

        {remainingItems.length > 0 ? (
          <div className={`grid gap-5 ${getColumnClass(columns)}`}>
            {remainingItems.map((item, index) => (
              <ProjectCard
                key={
                  readText(item, "_id") ||
                  readText(item, "slug") ||
                  `project-${index}`
                }
                item={item}
              />
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (variant === "masonry") {
    return (
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {items.map((item, index) => (
          <div
            key={
              readText(item, "_id") ||
              readText(item, "slug") ||
              `project-${index}`
            }
            className="mb-5 break-inside-avoid"
          >
            <ProjectCard item={item} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid gap-5 ${getColumnClass(columns)}`}>
      {items.map((item, index) => (
        <ProjectCard
          key={
            readText(item, "_id") ||
            readText(item, "slug") ||
            `project-${index}`
          }
          item={item}
        />
      ))}
    </div>
  );
}
