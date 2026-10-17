"use client";

import { useState } from "react";
import type { ContentItem } from "@/lib/content-data";

interface TestimonialsSectionProps {
  items: ContentItem[];
  variant: string;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function readRating(item: ContentItem): number | null {
  const value = item.rating;

  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 1 ||
    value > 5
  ) {
    return null;
  }

  return Math.floor(value);
}

function TestimonialCard({
  item,
  featured = false,
}: {
  item: ContentItem;
  featured?: boolean;
}) {
  const reviewerName = readText(item, "reviewerName");
  const roleCompany = readText(item, "roleCompany");
  const content = readText(item, "content");
  const rating = readRating(item);

  return (
    <article
      className={`h-full rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6 ${
        featured ? "sm:p-8" : ""
      }`}
    >
      {rating !== null && (
        <div
          className="mb-4 flex gap-1 text-amber-500"
          role="img"
          aria-label={`Rating: ${rating} out of 5`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} aria-hidden="true">
              {index < rating ? "★" : "☆"}
            </span>
          ))}
        </div>
      )}

      <span
        aria-hidden="true"
        className="block text-4xl leading-none text-[var(--site-primary)]"
      >
        “
      </span>

      {content && (
        <blockquote className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
          {content}
        </blockquote>
      )}

      <div className="mt-6 border-t border-[var(--site-border)] pt-4">
        {reviewerName && (
          <p className="font-semibold text-[var(--site-foreground)]">
            {reviewerName}
          </p>
        )}

        {roleCompany && (
          <p className="mt-1 text-sm text-[var(--site-muted)]">{roleCompany}</p>
        )}
      </div>
    </article>
  );
}

export function TestimonialsSection({
  items,
  variant,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) {
    return null;
  }

  if (variant === "carousel") {
    const activeItem = items[activeIndex] ?? items[0];

    function showPrevious() {
      setActiveIndex((current) =>
        current === 0 ? items.length - 1 : current - 1,
      );
    }

    function showNext() {
      setActiveIndex((current) =>
        current === items.length - 1 ? 0 : current + 1,
      );
    }

    return (
      <div className="mx-auto max-w-3xl">
        <div aria-live="polite" aria-atomic="true">
          <TestimonialCard
            key={
              readText(activeItem, "_id") ||
              `${readText(activeItem, "reviewerName")}-${activeIndex}`
            }
            item={activeItem}
            featured
          />
        </div>

        {items.length > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[var(--site-muted)]">
              {activeIndex + 1} of {items.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--site-border)] text-[var(--site-foreground)] transition-colors hover:bg-[var(--site-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-primary)]"
              >
                <span aria-hidden="true">←</span>
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next testimonial"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--site-border)] text-[var(--site-foreground)] transition-colors hover:bg-[var(--site-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-primary)]"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {items.map((item, index) => (
        <TestimonialCard
          key={
            readText(item, "_id") ||
            `${readText(item, "reviewerName")}-${index}`
          }
          item={item}
        />
      ))}
    </div>
  );
}
