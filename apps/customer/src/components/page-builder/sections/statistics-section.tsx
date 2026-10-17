import type { ContentItem } from "@/lib/content-data";

interface StatisticsSectionProps {
  items: ContentItem[];
  columns?: number;
}

function readLabel(item: ContentItem): string {
  const value = item.label;
  return typeof value === "string" ? value.trim() : "";
}

function readValue(item: ContentItem): number | null {
  const value = item.value;

  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : null;
}

function getColumnClass(columns: number): string {
  switch (Math.min(6, Math.max(1, Math.floor(columns)))) {
    case 1:
      return "grid-cols-1";
    case 2:
      return "grid-cols-2";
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

function StatisticCard({ item }: { item: ContentItem }) {
  const label = readLabel(item);
  const value = readValue(item);

  return (
    <article className="flex min-w-0 flex-col justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] px-5 py-7 text-center transition-transform duration-200 hover:-translate-y-1">
      {value !== null && (
        <p className="break-words text-3xl font-bold tracking-tight text-[var(--site-primary)] sm:text-4xl">
          {value.toLocaleString("en-US")}
        </p>
      )}

      {label && (
        <h3 className="mt-3 text-sm font-medium leading-6 text-[var(--site-muted)]">
          {label}
        </h3>
      )}
    </article>
  );
}

export function StatisticsSection({
  items,
  columns = 3,
}: StatisticsSectionProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className={`grid gap-4 ${getColumnClass(columns)}`}>
      {items.map((item, index) => (
        <StatisticCard
          key={
            typeof item._id === "string"
              ? item._id
              : `${readLabel(item)}-${index}`
          }
          item={item}
        />
      ))}
    </div>
  );
}
