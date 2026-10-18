import type { CSSProperties } from "react";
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

  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }

  return "";
}

function getItemKey(item: ContentItem, index: number): string {
  return (
    readText(item, "_id") ||
    readText(item, "id") ||
    readText(item, "slug") ||
    `${readText(item, "title") || "process"}-${index}`
  );
}

function StepMarker({
  index,
  isLast,
  timeline = false,
}: {
  index: number;
  isLast: boolean;
  timeline?: boolean;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${
        timeline ? "w-12 sm:w-14" : ""
      }`}
    >
      <span className="relative z-10 flex size-12 items-center justify-center rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] text-sm font-bold tabular-nums text-[var(--site-primary)] shadow-sm transition-[border-color,background-color,transform] duration-200 group-hover:border-[var(--site-primary)]/50 group-hover:bg-[var(--site-background)] motion-safe:group-hover:scale-105 motion-reduce:transition-none sm:size-14">
        {String(index + 1).padStart(2, "0")}
      </span>

      {timeline && !isLast ? (
        <span
          aria-hidden="true"
          className="absolute bottom-0 top-14 w-px translate-y-full bg-gradient-to-b from-[var(--site-primary)]/50 to-[var(--site-border)] sm:top-16"
        />
      ) : null}
    </div>
  );
}

function ProcessStep({
  item,
  index,
  variant,
  isLast,
  total,
}: {
  item: ContentItem;
  index: number;
  variant: string;
  isLast: boolean;
  total: number;
}) {
  const title = readText(item, "title");
  const description = readText(item, "description");
  const isTimeline = variant === "timeline";

  if (!title && !description) {
    return null;
  }

  const progressStyle = {
    "--step-progress": `${((index + 1) / total) * 100}%`,
  } as CSSProperties;

  if (isTimeline) {
    return (
      <article className="group relative grid min-w-0 grid-cols-12 gap-3 pb-9 last:pb-0 sm:gap-5 sm:pb-12">
        <div className="col-span-2 flex justify-center">
          <div className="relative flex h-full flex-col items-center">
            <span className="relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--site-border)] bg-[var(--site-surface)] text-xs font-bold tabular-nums text-[var(--site-primary)] shadow-sm transition-[border-color,transform] duration-200 group-hover:border-[var(--site-primary)]/60 motion-safe:group-hover:scale-105 motion-reduce:transition-none sm:size-12 sm:text-sm">
              {String(index + 1).padStart(2, "0")}
            </span>

            {!isLast ? (
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-12 bottom-0 w-px -translate-x-1/2 bg-[var(--site-border)] sm:top-14"
              >
                <span className="block h-1/2 w-full origin-top bg-[var(--site-primary)]/60 transition-transform duration-500 motion-safe:group-hover:scale-y-110 motion-reduce:transition-none" />
              </span>
            ) : null}
          </div>
        </div>

        <div className="col-span-10 min-w-0">
          <div className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-[border-color,box-shadow] duration-200 group-hover:border-[var(--site-primary)]/40 group-hover:shadow-md motion-reduce:transition-none sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--site-primary)]">
              Step {String(index + 1).padStart(2, "0")}
            </p>

            {title ? (
              <h3 className="mt-2 break-words text-lg font-semibold leading-snug tracking-tight text-[var(--site-foreground)] sm:text-xl">
                {title}
              </h3>
            ) : null}

            {description ? (
              <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
                {description}
              </p>
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      style={progressStyle}
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 transition-[border-color,box-shadow,transform] duration-300 hover:border-[var(--site-primary)]/50 hover:shadow-lg hover:shadow-black/5 motion-safe:hover:-translate-y-1 motion-reduce:transition-none sm:p-6"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[var(--site-primary)] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none"
      />

      <div className="flex items-center justify-between gap-3">
        <StepMarker index={index} isLast={isLast} />

        <span className="text-xs font-medium tabular-nums text-[var(--site-muted)]">
          {String(index + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-6 min-w-0">
        {title ? (
          <h3 className="break-words text-lg font-semibold leading-snug tracking-tight text-[var(--site-foreground)] sm:text-xl">
            {title}
          </h3>
        ) : null}

        {description ? (
          <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
            {description}
          </p>
        ) : null}
      </div>

      <div className="mt-auto pt-6">
        <div className="h-px w-full bg-[var(--site-border)]">
          <div
            aria-hidden="true"
            className="h-full bg-[var(--site-primary)]/70"
            style={{
              width: `var(--step-progress)`,
            }}
          />
        </div>

        {!isLast ? (
          <p className="mt-3 text-xs text-[var(--site-muted)]">
            Next step follows
            <span
              className="ml-2 text-[var(--site-primary)]"
              aria-hidden="true"
            >
              →
            </span>
          </p>
        ) : (
          <p className="mt-3 text-xs font-medium text-[var(--site-primary)]">
            Final step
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

  const isTimeline = variant === "timeline";

  if (isTimeline) {
    return (
      <div className="mx-auto max-w-3xl">
        {visibleItems.map((item, index) => (
          <ProcessStep
            key={getItemKey(item, index)}
            item={item}
            index={index}
            variant="timeline"
            isLast={index === visibleItems.length - 1}
            total={visibleItems.length}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid items-stretch gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
      {visibleItems.map((item, index) => (
        <ProcessStep
          key={getItemKey(item, index)}
          item={item}
          index={index}
          variant="steps"
          isLast={index === visibleItems.length - 1}
          total={visibleItems.length}
        />
      ))}
    </div>
  );
}
