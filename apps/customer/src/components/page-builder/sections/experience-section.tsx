import type { ContentItem } from "@/lib/content-data";

interface ExperienceSectionProps {
  items: ContentItem[];
  variant: string;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  return "";
}

function readBoolean(item: ContentItem, key: string): boolean {
  return item[key] === true;
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" && !(value instanceof Date)) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function getDateRange(item: ContentItem): string {
  const startDate = formatDate(item.startDate);
  const isCurrent = readBoolean(item, "isCurrent");
  const endDate = isCurrent ? "Present" : formatDate(item.endDate);

  if (startDate && endDate) {
    return `${startDate} – ${endDate}`;
  }

  return startDate || endDate;
}

function ExperienceItem({
  item,
  index,
  variant,
}: {
  item: ContentItem;
  index: number;
  variant: string;
}) {
  const title = readText(item, "title");
  const organisation = readText(item, "organisation");
  const description = readText(item, "description");
  const dateRange = getDateRange(item);
  const isCurrent = readBoolean(item, "isCurrent");

  return (
    <article
      className={`relative min-w-0 ${
        variant === "cards"
          ? "rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--site-primary)]/50 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
          : "border-l-2 border-[var(--site-border)] pb-9 pl-7 last:pb-0"
      }`}
    >
      {variant !== "cards" && (
        <span
          aria-hidden="true"
          className={`absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-[var(--site-background)] ${
            isCurrent ? "bg-[var(--site-primary)]" : "bg-[var(--site-muted)]"
          }`}
        />
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {title && (
            <h3 className="text-lg font-semibold leading-snug text-[var(--site-foreground)]">
              {title}
            </h3>
          )}

          {organisation && (
            <p className="mt-1 font-medium text-[var(--site-primary)]">
              {organisation}
            </p>
          )}
        </div>

        {dateRange && (
          <span className="shrink-0 rounded-full border border-[var(--site-border)] px-3 py-1 text-xs font-medium text-[var(--site-muted)]">
            {dateRange}
          </span>
        )}
      </div>

      {isCurrent && (
        <span className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[var(--site-primary)]">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full bg-[var(--site-primary)]"
          />
          Current experience
        </span>
      )}

      {description && (
        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
          {description}
        </p>
      )}
    </article>
  );
}

export function ExperienceSection({ items, variant }: ExperienceSectionProps) {
  if (items.length === 0) {
    return null;
  }

  if (variant === "cards") {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((item, index) => (
          <ExperienceItem
            key={readText(item, "_id") || `${readText(item, "title")}-${index}`}
            item={item}
            index={index}
            variant={variant}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pl-2">
      {items.map((item, index) => (
        <ExperienceItem
          key={readText(item, "_id") || `${readText(item, "title")}-${index}`}
          item={item}
          index={index}
          variant={variant}
        />
      ))}
    </div>
  );
}
