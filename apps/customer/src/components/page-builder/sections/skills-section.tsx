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

function getColumnClass(columns: number): string {
  switch (Math.min(6, Math.max(1, Math.floor(columns)))) {
    case 1:
      return "grid-cols-1";
    case 2:
      return "grid-cols-1 sm:grid-cols-2";
    case 3:
      return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
    case 4:
      return "grid-cols-2 lg:grid-cols-4";
    case 5:
      return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5";
    default:
      return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";
  }
}

function SkillCard({ item, variant }: { item: ContentItem; variant: string }) {
  const name = readText(item, "name");
  const category = readText(item, "category");
  const description = readText(item, "description");
  const level = readText(item, "level");

  if (variant === "compact") {
    return (
      <article className="flex min-w-0 flex-col rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)] p-4">
        <h3 className="break-words font-semibold text-[var(--site-foreground)]">
          {name}
        </h3>

        {level && (
          <span className="mt-2 w-fit rounded-full bg-[var(--site-background)] px-2.5 py-1 text-xs font-medium text-[var(--site-muted)]">
            {level}
          </span>
        )}
      </article>
    );
  }

  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-transform duration-200 hover:-translate-y-1">
      {category && (
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--site-primary)]">
          {category}
        </p>
      )}

      <h3 className="mt-2 break-words text-lg font-semibold text-[var(--site-foreground)]">
        {name}
      </h3>

      {description && (
        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--site-muted)]">
          {description}
        </p>
      )}

      {level && (
        <div className="mt-auto pt-4">
          <span className="inline-flex rounded-full border border-[var(--site-border)] px-3 py-1 text-xs font-medium text-[var(--site-muted)]">
            {level}
          </span>
        </div>
      )}
    </article>
  );
}

export function SkillsSection({
  items,
  variant,
  columns = 3,
}: SkillsSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`grid items-stretch gap-4 ${getColumnClass(columns)}`}>
      {items.map((item, index) => (
        <SkillCard
          key={readText(item, "_id") || `${readText(item, "name")}-${index}`}
          item={item}
          variant={variant}
        />
      ))}
    </div>
  );
}
