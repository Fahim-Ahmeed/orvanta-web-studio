"use client";

import { useEffect, useRef, type ReactNode } from "react";

type AnimationPreset =
  | "none"
  | "fade"
  | "fade-up"
  | "slide-left"
  | "slide-right"
  | "zoom";

interface SectionRevealProps {
  preset?: string;
  children: ReactNode;
}

const PRESETS = new Set<AnimationPreset>([
  "none",
  "fade",
  "fade-up",
  "slide-left",
  "slide-right",
  "zoom",
]);

export function SectionReveal({
  preset = "none",
  children,
}: SectionRevealProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  const safePreset: AnimationPreset = PRESETS.has(preset as AnimationPreset)
    ? (preset as AnimationPreset)
    : "none";

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    if (
      safePreset === "none" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      element.classList.add("is-visible");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add("is-visible");
          observer.unobserve(element);
        }
      },
      { threshold: 0.12 },
    );

    element.dataset.revealReady = "true";
    observer.observe(element);

    return () => observer.disconnect();
  }, [safePreset]);

  return (
    <div ref={elementRef} className={`site-reveal site-reveal--${safePreset}`}>
      {children}
    </div>
  );
}
