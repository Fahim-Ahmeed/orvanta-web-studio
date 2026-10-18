import type { ContentItem } from "@/lib/content-data";

interface SkillsSectionProps {
  items: ContentItem[];
  variant: string;
  columns?: number;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function getSkillKey(item: ContentItem, index: number): string {
  return (
    readText(item, "_id") ||
    readText(item, "id") ||
    readText(item, "slug") ||
    `${readText(item, "name") || "skill"}-${index}`
  );
}

function getColumnClass(columns: number): string {
  const safeColumns = Math.min(
    6,
    Math.max(1, Math.floor(Number.isFinite(columns) ? columns : 3)),
  );

  switch (safeColumns) {
    case 1:
      return "grid-cols-1";
    case 2:
      return "grid-cols-1 sm:grid-cols-2";
    case 3:
      return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    case 4:
      return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";
    case 5:
      return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5";
    default:
      return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6";
  }
}

function SkillCard({ item, variant }: { item: ContentItem; variant: string }) {
  const name = readText(item, "name");
  const category = readText(item, "category");
  const description = readText(item, "description");
  const level = readText(item, "level");

  if (variant === "compact") {
    return (
      <article className="group flex h-full min-w-0 items-start gap-3 rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] p-4 transition-[border-color,background-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 motion-safe:transition-transform hover:border-[var(--site-primary)]/40 motion-reduce:transition-none">
        <span
          aria-hidden="true"
          className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--site-primary)] transition-transform duration-200 group-hover:scale-125 motion-reduce:transition-none"
        />

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-semibold leading-6 text-[var(--site-foreground)]">
            {name}
          </h3>

          {category ? (
            <p className="mt-1 break-words text-xs leading-5 text-[var(--site-muted)]">
              {category}
            </p>
          ) : null}

          {level ? (
            <span className="mt-3 inline-flex max-w-full break-words rounded-full border border-[var(--site-border)] bg-[var(--site-background)] px-2.5 py-1 text-xs font-medium text-[var(--site-muted)]">
              {level}
            </span>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-[border-color,box-shadow,transform] duration-200 motion-safe:hover:-translate-y-1 hover:border-[var(--site-primary)]/40 hover:shadow-lg hover:shadow-black/5 motion-reduce:transition-none sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--site-border)] bg-[var(--site-background)]"
        >
          <span className="size-2.5 rounded-full bg-[var(--site-primary)]" />
        </span>

        {category ? (
          <span className="max-w-[65%] break-words text-right text-xs font-semibold uppercase tracking-wider text-[var(--site-primary)]">
            {category}
          </span>
        ) : null}
      </div>

      <h3 className="break-words text-lg font-semibold leading-snug tracking-tight text-[var(--site-foreground)]">
        {name}
      </h3>

      {description ? (
        <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
          {description}
        </p>
      ) : null}

      {level ? (
        <div className="mt-auto pt-5">
          <span className="inline-flex max-w-full break-words rounded-full border border-[var(--site-border)] bg-[var(--site-background)] px-3 py-1.5 text-xs font-medium text-[var(--site-muted)]">
            {level}
          </span>
        </div>
      ) : null}
    </article>
  );
}

export function SkillsSection({
  items,
  variant,
  columns = 3,
}: SkillsSectionProps) {
  const validItems = items.filter((item) => readText(item, "name").length > 0);

  if (validItems.length === 0) {
    return null;
  }

  const isCompact = variant === "compact";

  return (
    <div
      className={`grid items-stretch gap-4 sm:gap-5 ${getColumnClass(
        isCompact ? Math.min(columns, 4) : columns,
      )}`}
    >
      {validItems.map((item, index) => (
        <SkillCard
          key={getSkillKey(item, index)}
          item={item}
          variant={isCompact ? "compact" : "grid"}
        />
      ))}
    </div>
  );
}
