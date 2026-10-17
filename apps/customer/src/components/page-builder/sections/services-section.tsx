import type { ContentItem } from "@/lib/content-data";

interface ServicesSectionProps {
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
      className={`flex h-full flex-col rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg ${
        featured ? "sm:p-8 ring-1 ring-[var(--site-primary)]/20" : ""
      }`}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-[var(--site-background)] text-lg font-semibold text-[var(--site-primary)]"
        >
          {icon.slice(0, 2)}
        </span>
      ) : null}

      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>

      {description ? (
        <p className="mt-3 flex-1 whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
          {description}
        </p>
      ) : null}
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
      <div className="flex flex-col gap-4">
        {items.map((item, index) => (
          <div
            key={
              readText(item, "_id") ||
              readText(item, "slug") ||
              `service-${index}`
            }
          >
            <ServiceCard item={item} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "featured") {
    const [featuredItem, ...remainingItems] = items;

    return (
      <div className="grid gap-5 md:grid-cols-2">
        <div className="min-w-0 md:row-span-2">
          <ServiceCard item={featuredItem} featured />
        </div>

        {remainingItems.map((item, index) => (
          <div
            key={
              readText(item, "_id") ||
              readText(item, "slug") ||
              `service-${index}`
            }
            className="min-w-0"
          >
            <ServiceCard item={item} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`grid gap-5 ${getColumnClass(columns)}`}>
      {items.map((item, index) => (
        <div
          key={
            readText(item, "_id") ||
            readText(item, "slug") ||
            `service-${index}`
          }
          className="min-w-0"
        >
          <ServiceCard item={item} />
        </div>
      ))}
    </div>
  );
}
