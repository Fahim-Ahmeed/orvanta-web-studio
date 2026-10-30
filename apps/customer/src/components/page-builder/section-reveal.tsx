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

    let revealObserver: IntersectionObserver | undefined;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (
      safePreset === "none" ||
      reduceMotion ||
      !("IntersectionObserver" in window)
    ) {
      element.classList.add("is-visible");
    } else {
      revealObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            element.classList.add("is-visible");
            revealObserver?.unobserve(element);
          }
        },
        { threshold: 0.12 },
      );

      element.dataset.revealReady = "true";
      revealObserver.observe(element);
    }

    // On touch devices, highlight only the card nearest the viewport center.
    // A scroll listener is used instead of percentage rootMargins because
    // IntersectionObserver percentage margins are resolved against root width.
    const touchQuery = window.matchMedia("(hover: none) and (pointer: coarse)");
    let animationFrame = 0;

    const updateActiveCard = () => {
      if (!touchQuery.matches) return;

      const viewportCenter = window.innerHeight / 2;
      const activationDistance = window.innerHeight * 0.22;
      const cards = Array.from(
        document.querySelectorAll<HTMLElement>(
          ".site-reveal article, .site-reveal [data-scroll-highlight]",
        ),
      );

      let closest: HTMLElement | null = null;
      let closestDistance = Number.POSITIVE_INFINITY;

      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom <= 0 || rect.top >= window.innerHeight) continue;

        const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
        if (distance < closestDistance) {
          closest = card;
          closestDistance = distance;
        }
      }

      document
        .querySelectorAll<HTMLElement>(".is-scroll-active")
        .forEach((card) => card.classList.remove("is-scroll-active"));

      if (closest && closestDistance <= activationDistance) {
        closest.classList.add("is-scroll-active");
      }
    };

    const scheduleActiveCardUpdate = () => {
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(updateActiveCard);
    };

    const setupCardHighlight = () => {
      if (!touchQuery.matches) {
        document
          .querySelectorAll<HTMLElement>(".is-scroll-active")
          .forEach((card) => card.classList.remove("is-scroll-active"));
        return;
      }
      scheduleActiveCardUpdate();
    };

    window.addEventListener("scroll", scheduleActiveCardUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleActiveCardUpdate);
    touchQuery.addEventListener("change", setupCardHighlight);
    setupCardHighlight();

    return () => {
      revealObserver?.disconnect();
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleActiveCardUpdate);
      window.removeEventListener("resize", scheduleActiveCardUpdate);
      touchQuery.removeEventListener("change", setupCardHighlight);
    };
  }, [safePreset]);

  return (
    <div ref={elementRef} className={`site-reveal site-reveal--${safePreset}`}>
      {children}
    </div>
  );
}
