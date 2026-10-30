"use client";

import { useId, useState } from "react";
import type { ContentItem } from "@/lib/content-data";

interface FAQSectionProps {
  items: ContentItem[];
  variant: string;
  allowMultipleOpen?: boolean;
}

interface FAQEntry {
  id: string;
  question: string;
  answer: string;
  displayOrder: number;
  originalIndex: number;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function readFirstText(item: ContentItem, keys: string[]): string {
  for (const key of keys) {
    const value = readText(item, key);
    if (value) return value;
  }

  return "";
}

function readDisplayOrder(item: ContentItem): number {
  const value = item.displayOrder;

  return typeof value === "number" && Number.isFinite(value)
    ? value
    : Number.MAX_SAFE_INTEGER;
}

function FAQItem({
  faq,
  index,
  isOpen,
  onToggle,
}: {
  faq: FAQEntry;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const generatedId = useId();
  const triggerId = `faq-trigger-${generatedId}`;
  const panelId = `faq-panel-${generatedId}`;

  return (
    <article
      className={[
        "min-w-0 overflow-hidden rounded-2xl border",
        "border-[var(--site-border)] bg-[var(--site-surface)]",
        "transition-[border-color,box-shadow] duration-200",
        "hover:border-[var(--site-primary)]/45 hover:shadow-md",
        isOpen ? "border-[var(--site-primary)]/40" : "",
      ].join(" ")}
    >
      <h3>
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className={[
            "flex w-full items-start gap-4 p-5 text-left sm:p-6",
            "focus-visible:outline focus-visible:outline-2",
            "focus-visible:outline-offset-[-3px]",
            "focus-visible:outline-[var(--site-primary)]",
          ].join(" ")}
        >
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--site-border)] bg-[var(--site-background)] text-xs font-semibold text-[var(--site-primary)]"
          >
            {String(index + 1).padStart(2, "0")}
          </span>

          <span className="min-w-0 flex-1 break-words pt-1 text-sm font-semibold leading-6 text-[var(--site-foreground)] sm:text-base">
            {faq.question}
          </span>

          <span
            aria-hidden="true"
            className={[
              "flex size-8 shrink-0 items-center justify-center",
              "rounded-full border border-[var(--site-border)]",
              "text-lg text-[var(--site-foreground)]",
              "transition-transform duration-200",
              "motion-reduce:transition-none",
              isOpen ? "rotate-45" : "",
            ].join(" ")}
          >
            +
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        hidden={!isOpen}
        className="border-t border-[var(--site-border)]"
      >
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <p className="whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)] sm:text-base sm:leading-8">
            {faq.answer}
          </p>
        </div>
      </div>
    </article>
  );
}

export function FAQSection({
  items,
  variant,
  allowMultipleOpen = false,
}: FAQSectionProps) {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  const faqs: FAQEntry[] = items
    .map((item, originalIndex) => ({
      id: readFirstText(item, ["_id", "id"]) || `faq-${originalIndex}`,
      question: readFirstText(item, ["question", "title"]),
      answer: readFirstText(item, ["answer", "description", "content"]),
      displayOrder: readDisplayOrder(item),
      originalIndex,
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0)
    .sort(
      (a, b) =>
        a.displayOrder - b.displayOrder || a.originalIndex - b.originalIndex,
    );

  function toggleFAQ(id: string) {
    setOpenIds((previous) => {
      const next = new Set(allowMultipleOpen ? previous : []);

      if (previous.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  if (faqs.length === 0) {
    return null;
  }

  const isTwoColumn = variant === "two-column";

  return (
    <div
      className={[
        "grid items-start gap-4 sm:gap-5",
        isTwoColumn ? "md:grid-cols-2" : "grid-cols-1",
      ].join(" ")}
    >
      {faqs.map((faq, index) => (
        <FAQItem
          key={faq.id}
          faq={faq}
          index={index}
          isOpen={openIds.has(faq.id)}
          onToggle={() => toggleFAQ(faq.id)}
        />
      ))}
    </div>
  );
}
