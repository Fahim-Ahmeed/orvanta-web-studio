"use client";

import { useId, useState } from "react";
import type { ContentItem } from "@/lib/content-data";

interface FAQSectionProps {
  items: ContentItem[];
  variant: string;
  allowMultipleOpen: boolean;
}

function readText(item: ContentItem, keys: string[], fallback = ""): string {
  for (const key of keys) {
    const value = item[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return fallback;
}

function FAQItem({
  item,
  index,
  baseId,
  isOpen,
  onToggle,
}: {
  item: ContentItem;
  index: number;
  baseId: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const question = readText(item, ["question", "title"], "Question");
  const answer = readText(item, ["answer", "description", "content"]);
  const answerId = `${baseId}-answer-${index}`;

  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-[var(--site-border)] bg-[var(--site-surface)]">
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={answerId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold text-[var(--site-foreground)] outline-offset-[-3px] transition-colors hover:bg-[var(--site-background)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-primary)]"
        >
          <span>{question}</span>
          <span
            aria-hidden="true"
            className="shrink-0 text-xl text-[var(--site-primary)]"
          >
            {isOpen ? "−" : "+"}
          </span>
        </button>
      </h3>

      <div id={answerId} hidden={!isOpen} className="px-5 pb-5">
        {answer && (
          <p className="whitespace-pre-line text-sm leading-7 text-[var(--site-muted)]">
            {answer}
          </p>
        )}
      </div>
    </article>
  );
}

export function FAQSection({
  items,
  variant,
  allowMultipleOpen,
}: FAQSectionProps) {
  const baseId = useId();
  const [openIndexes, setOpenIndexes] = useState<number[]>([]);

  if (items.length === 0) {
    return null;
  }

  function toggleItem(index: number) {
    setOpenIndexes((current) => {
      const isOpen = current.includes(index);

      if (allowMultipleOpen) {
        return isOpen
          ? current.filter((itemIndex) => itemIndex !== index)
          : [...current, index];
      }

      return isOpen ? [] : [index];
    });
  }

  return (
    <div
      className={`grid gap-4 ${
        variant === "two-column" ? "md:grid-cols-2" : "grid-cols-1"
      }`}
    >
      {items.map((item, index) => (
        <FAQItem
          key={readText(item, ["_id", "id"]) || `faq-${index}`}
          item={item}
          index={index}
          baseId={baseId}
          isOpen={openIndexes.includes(index)}
          onToggle={() => toggleItem(index)}
        />
      ))}
    </div>
  );
}
