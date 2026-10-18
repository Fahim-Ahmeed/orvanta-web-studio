"use client";

import { useEffect, useRef, useState } from "react";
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
  const safeColumns = Number.isFinite(columns)
    ? Math.min(6, Math.max(1, Math.floor(columns)))
    : 3;

  switch (safeColumns) {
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

function useCountUp(target: number | null, duration = 1600) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (target === null) {
      return;
    }

    const element = elementRef.current;

    if (!element) {
      return;
    }

    let animationFrame = 0;
    let hasStarted = false;
    let cancelled = false;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const startAnimation = () => {
      if (hasStarted || cancelled) {
        return;
      }

      hasStarted = true;
      setIsVisible(true);

      if (mediaQuery.matches || target === 0) {
        setCount(target);
        return;
      }

      const startTime = performance.now();

      const animate = (now: number) => {
        if (cancelled) {
          return;
        }

        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);

        setCount(Math.round(target * easedProgress));

        if (progress < 1) {
          animationFrame = window.requestAnimationFrame(animate);
        } else {
          setCount(target);
        }
      };

      animationFrame = window.requestAnimationFrame(animate);
    };

    if (mediaQuery.matches) {
      startAnimation();
    } else if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            startAnimation();
            observer.disconnect();
          }
        },
        {
          threshold: 0.2,
          rootMargin: "0px 0px -32px 0px",
        },
      );

      observer.observe(element);

      return () => {
        cancelled = true;
        observer.disconnect();
        window.cancelAnimationFrame(animationFrame);
      };
    } else {
      startAnimation();
    }

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
    };
  }, [target, duration]);

  return { count, isVisible, elementRef };
}

function StatisticCard({ item }: { item: ContentItem }) {
  const prefix = typeof item.prefix === "string" ? item.prefix : "";

  const suffix = typeof item.suffix === "string" ? item.suffix : "";
  const label = readLabel(item);
  const value = readValue(item);
  const { count, isVisible, elementRef } = useCountUp(value);

  if (value === null || !label) {
    return null;
  }

  const formattedValue = count.toLocaleString("en-US");
  const finalValue = value.toLocaleString("en-US");

  return (
    <article
      ref={elementRef}
      aria-label={`${label}: ${prefix}${finalValue}${suffix}`}
      className="group relative flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] px-5 py-7 text-center shadow-sm transition-[border-color,box-shadow,transform] duration-300 hover:border-[var(--site-primary)]/40 hover:shadow-xl hover:shadow-black/5 motion-safe:hover:-translate-y-1 motion-reduce:transition-none sm:px-6 sm:py-9"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-[var(--site-primary)] transition-transform duration-700 motion-reduce:transition-none"
        style={{
          transform: isVisible ? "scaleX(1)" : undefined,
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 size-28 rounded-full bg-[var(--site-primary)] opacity-[0.04] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.12]"
      />

      <div className="relative">
        <p className="break-words text-3xl font-bold leading-tight tracking-tight tabular-nums text-[var(--site-primary)] sm:text-4xl lg:text-5xl">
          <span aria-hidden="true">
            {prefix}
            {formattedValue}
            {count === value && suffix}
          </span>

          <span className="sr-only">
            {prefix}
            {finalValue}
            {suffix}
          </span>
        </p>

        <h3 className="mt-3 break-words text-sm font-medium leading-6 text-[var(--site-muted)] sm:text-base">
          {label}
        </h3>

        <div
          aria-hidden="true"
          className="mx-auto mt-5 h-0.5 w-10 rounded-full bg-[var(--site-primary)]/30 transition-[width,background-color] duration-300 group-hover:w-16 group-hover:bg-[var(--site-primary)]"
        />
      </div>
    </article>
  );
}

export function StatisticsSection({
  items,
  columns = 3,
}: StatisticsSectionProps) {
  const visibleItems = items.filter(
    (item) => readLabel(item) && readValue(item) !== null,
  );

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <div
      className={`grid items-stretch gap-4 sm:gap-5 ${getColumnClass(columns)}`}
    >
      {visibleItems.map((item, index) => (
        <StatisticCard
          key={
            readLabel(item) && typeof item._id === "string" && item._id
              ? item._id
              : `${readLabel(item)}-${index}`
          }
          item={item}
        />
      ))}
    </div>
  );
}
