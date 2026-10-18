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

  return Math.round(value);
}

function readDisplayOrder(item: ContentItem): number {
  const value = item.displayOrder;

  return typeof value === "number" && Number.isFinite(value)
    ? value
    : Number.MAX_SAFE_INTEGER;
}

function getReviewerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "C";

  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`Rated ${rating} out of 5`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={
            index < rating ? "text-amber-500" : "text-[var(--site-border)]"
          }
        >
          ★
        </span>
      ))}
    </div>
  );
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
      className={[
        "flex h-full min-w-0 flex-col rounded-2xl border",
        "border-[var(--site-border)] bg-[var(--site-surface)]",
        "p-5 sm:p-6",
        "transition duration-200 ease-out",
        "hover:border-[var(--site-primary)]/30 hover:shadow-md",
        featured ? "sm:p-8" : "",
      ].join(" ")}
    >
      {rating !== null && (
        <div className="mb-5">
          <RatingStars rating={rating} />
        </div>
      )}

      <div
        aria-hidden="true"
        className="mb-2 text-5xl font-semibold leading-none text-[var(--site-primary)]"
      >
        “
      </div>

      <blockquote className="flex-1 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)] sm:text-base sm:leading-8">
        {content}
      </blockquote>

      <footer className="mt-6 border-t border-[var(--site-border)] pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--site-border)] bg-[var(--site-background)] text-sm font-semibold text-[var(--site-primary)]"
          >
            {getReviewerInitials(reviewerName)}
          </div>

          <div className="min-w-0">
            <p className="break-words font-semibold text-[var(--site-foreground)]">
              {reviewerName}
            </p>

            {roleCompany && (
              <p className="mt-1 break-words text-sm leading-5 text-[var(--site-muted)]">
                {roleCompany}
              </p>
            )}
          </div>
        </div>
      </footer>
    </article>
  );
}

export function TestimonialsSection({
  items,
  variant,
}: TestimonialsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const visibleItems = items
    .filter(
      (item) =>
        readText(item, "reviewerName").length > 0 &&
        readText(item, "content").length > 0,
    )
    .map((item, originalIndex) => ({
      item,
      originalIndex,
      displayOrder: readDisplayOrder(item),
    }))
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder || a.originalIndex - b.originalIndex,
    )
    .map(({ item }) => item);

  if (visibleItems.length === 0) {
    return null;
  }

  if (variant === "carousel") {
    const safeActiveIndex = activeIndex % visibleItems.length;
    const activeItem = visibleItems[safeActiveIndex];

    function showPrevious() {
      setActiveIndex((current) =>
        current <= 0 ? visibleItems.length - 1 : current - 1,
      );
    }

    function showNext() {
      setActiveIndex((current) =>
        current >= visibleItems.length - 1 ? 0 : current + 1,
      );
    }

    return (
      <div className="mx-auto w-full max-w-3xl">
        <div aria-live="polite" aria-atomic="true">
          <TestimonialCard
            key={
              readText(activeItem, "_id") ||
              `${readText(activeItem, "reviewerName")}-${safeActiveIndex}`
            }
            item={activeItem}
            featured
          />
        </div>

        {visibleItems.length > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[var(--site-muted)]">
              Testimonial {safeActiveIndex + 1} of {visibleItems.length}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--site-border)] text-lg text-[var(--site-foreground)] transition-colors hover:bg-[var(--site-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-primary)]"
              >
                <span aria-hidden="true">←</span>
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Next testimonial"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--site-border)] text-lg text-[var(--site-foreground)] transition-colors hover:bg-[var(--site-surface)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--site-primary)]"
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
    <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
      {visibleItems.map((item, index) => (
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
