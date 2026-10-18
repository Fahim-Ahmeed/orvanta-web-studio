import type { ContentItem } from "@/lib/content-data";
import { MediaImage } from "../media-image";
interface ServicesSectionProps {
  items: ContentItem[];
  variant: string;
  columns?: number;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

const SERVICE_ICON_PATHS: Record<string, string> = {
  code: "M8 17 3 12l5-5 M16 7l5 5-5 5 M14 4l-4 16",
  palette:
    "M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 0-4h-1a2 2 0 0 1 0-4h4a4 4 0 0 0 4-4c0-3.3-3.6-6-8-6Z",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.4-4.4",
  megaphone:
    "M3 11v2a2 2 0 0 0 2 2h2l3 5h3l-2-6 9-4V6L10 10H5a2 2 0 0 0-2 1ZM19 8a5 5 0 0 1 0 8",
  cloud: "M7 18a5 5 0 0 1-.6-10A7 7 0 0 1 20 10a4 4 0 0 1 0 8Z",
  "shield-check": "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM9 12l2 2 4-4",
  smartphone:
    "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2",
  database:
    "M12 3c5 0 8 1.3 8 3s-3 3-8 3-8-1.3-8-3 3-3 8-3ZM4 6v12c0 1.7 3 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3 3 8 3s8-1.3 8-3",
  "shopping-cart": "M3 3h2l2.5 12h11L21 7H6 M9 20h.01 M18 20h.01",
};

function ServiceIcon({ name }: { name: string }) {
  const path = SERVICE_ICON_PATHS[name];

  if (!path) return <span aria-hidden="true">+</span>;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
    >
      <path d={path} />
    </svg>
  );
}

function ServiceVisual({
  item,
  icon,
  className,
}: {
  item: ContentItem;
  icon: string;
  className: string;
}) {
  const mediaValue = item.media;
  const media =
    mediaValue &&
    typeof mediaValue === "object" &&
    "url" in mediaValue &&
    typeof mediaValue.url === "string"
      ? {
          url: mediaValue.url,
          altText:
            "altText" in mediaValue && typeof mediaValue.altText === "string"
              ? mediaValue.altText
              : "",
          displayName:
            "displayName" in mediaValue &&
            typeof mediaValue.displayName === "string"
              ? mediaValue.displayName
              : "",
        }
      : null;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--site-border)] bg-[var(--site-background)] text-[var(--site-primary)] ${className}`}
    >
      {media ? (
        <MediaImage
          media={media}
          className="size-full rounded-none"
          sizes="48px"
        />
      ) : icon ? (
        <ServiceIcon name={icon} />
      ) : (
        <span className="text-sm font-bold">+</span>
      )}
    </span>
  );
}

function getServiceKey(item: ContentItem, index: number): string {
  return (
    readText(item, "_id") ||
    readText(item, "id") ||
    readText(item, "slug") ||
    `service-${index}`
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

function ServiceCard({
  item,
  featured = false,
}: {
  item: ContentItem;
  featured?: boolean;
}) {
  const title = readText(item, "title");
  const description = readText(item, "description");
  const icon = readText(item, "icon");

  return (
    <article
      className={`group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border bg-[var(--site-surface)] p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 motion-reduce:transform-none motion-reduce:transition-none ${
        featured
          ? "border-[var(--site-primary)]/40 ring-1 ring-[var(--site-primary)]/10 sm:p-8"
          : "border-[var(--site-border)] hover:border-[var(--site-primary)]/45"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-[var(--site-primary)] transition-transform duration-200 group-hover:scale-x-100 motion-reduce:transition-none"
      />

      <div className="mb-6 flex items-start justify-between gap-4">
        <ServiceVisual
          item={item}
          icon={icon}
          className="size-12 text-lg font-semibold"
        />

        {featured ? (
          <span className="rounded-full border border-[var(--site-primary)]/20 bg-[var(--site-primary)]/10 px-3 py-1 text-xs font-semibold text-[var(--site-primary)]">
            Featured
          </span>
        ) : (
          <span
            aria-hidden="true"
            className="text-lg text-[var(--site-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--site-primary)] motion-reduce:transition-none"
          >
            ↗
          </span>
        )}
      </div>

      <h3 className="break-words text-lg font-semibold leading-7 tracking-tight text-[var(--site-foreground)] sm:text-xl">
        {title || "Service"}
      </h3>

      {description ? (
        <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
          {description}
        </p>
      ) : null}

      <div aria-hidden="true" className="mt-auto pt-6">
        <div className="h-px w-full bg-[var(--site-border)] transition-colors duration-200 group-hover:bg-[var(--site-primary)]/30 motion-reduce:transition-none" />
      </div>
    </article>
  );
}

export function ServicesSection({
  items,
  variant,
  columns = 3,
}: ServicesSectionProps) {
  if (items.length === 0) return null;

  if (variant === "list") {
    return (
      <ul className="flex list-none flex-col gap-4 p-0">
        {items.map((item, index) => {
          const title = readText(item, "title");
          const description = readText(item, "description");
          const icon = readText(item, "icon");

          return (
            <li key={getServiceKey(item, index)} className="min-w-0">
              <article className="group flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-colors duration-200 hover:border-[var(--site-primary)]/45 sm:flex-row sm:items-start sm:gap-6 sm:p-6 motion-reduce:transition-none">
                <div className="flex shrink-0 items-center gap-4 sm:w-48">
                  <ServiceVisual item={item} icon={icon} className="size-11" />

                  <h3 className="break-words text-base font-semibold leading-6 text-[var(--site-foreground)]">
                    {title || "Service"}
                  </h3>
                </div>

                {description ? (
                  <p className="min-w-0 flex-1 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
                    {description}
                  </p>
                ) : null}

                <span
                  aria-hidden="true"
                  className="hidden shrink-0 text-lg text-[var(--site-muted)] transition-colors group-hover:text-[var(--site-primary)] sm:block"
                >
                  ↗
                </span>
              </article>
            </li>
          );
        })}
      </ul>
    );
  }

  if (variant === "featured") {
    const [featuredItem, ...remainingItems] = items;

    return (
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <div className="min-w-0 md:row-span-2">
          <ServiceCard item={featuredItem} featured />
        </div>

        {remainingItems.map((item, index) => (
          <div key={getServiceKey(item, index + 1)} className="min-w-0">
            <ServiceCard item={item} />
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
        <div key={getServiceKey(item, index)} className="min-w-0">
          <ServiceCard item={item} />
        </div>
      ))}
    </div>
  );
}
