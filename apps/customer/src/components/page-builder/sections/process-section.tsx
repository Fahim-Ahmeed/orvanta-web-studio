import type { ContentItem } from "@/lib/content-data";

interface ProcessSectionProps {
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

function ProcessStep({
  item,
  index,
  variant,
  isLast,
}: {
  item: ContentItem;
  index: number;
  variant: string;
  isLast: boolean;
}) {
  const title = readText(item, "title");
  const description = readText(item, "description");

  if (!title && !description) {
    return null;
  }

  const number = String(index + 1).padStart(2, "0");
  const isTimeline = variant === "timeline";

  return (
    <article
      className={`relative min-w-0 ${
        isTimeline
          ? "grid grid-cols-[3rem_minmax(0,1fr)] gap-4 pb-9 last:pb-0 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6"
          : "flex h-full flex-col items-start rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6"
      }`}
    >
      <div className="relative flex h-full flex-col items-center">
        <span className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--site-border)] bg-[var(--site-surface)] text-sm font-semibold text-[var(--site-primary)] sm:h-12 sm:w-12">
          {number}
        </span>

        {isTimeline && !isLast && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 top-12 w-px bg-[var(--site-border)] sm:top-12"
          />
        )}
      </div>

      <div className={isTimeline ? "min-w-0 pt-2" : "mt-5 min-w-0"}>
        {title && (
          <h3 className="text-lg font-semibold leading-snug text-[var(--site-foreground)]">
            {title}
          </h3>
        )}

        {description && (
          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
            {description}
          </p>
        )}
      </div>
    </article>
  );
}

export function ProcessSection({ items, variant }: ProcessSectionProps) {
  const visibleItems = items.filter(
    (item) => readText(item, "title") || readText(item, "description"),
  );

  if (visibleItems.length === 0) {
    return null;
  }

  if (variant === "timeline") {
    return (
      <div className="mx-auto max-w-3xl">
        {visibleItems.map((item, index) => (
          <ProcessStep
            key={
              readText(item, "_id") ||
              `${readText(item, "title")}-${index}`
            }
            item={item}
            index={index}
            variant={variant}
            isLast={index === visibleItems.length - 1}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {visibleItems.map((item, index) => (
        <ProcessStep
          key={
            readText(item, "_id") ||
            `${readText(item, "title")}-${index}`
          }
          item={item}
          index={index}
          variant="steps"
          isLast
        />
      ))}
    </div>
  );
}
