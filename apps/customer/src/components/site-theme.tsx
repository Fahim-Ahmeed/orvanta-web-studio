import type { CSSProperties, ReactNode } from "react";
import type { DesignTokens } from "@/lib/types";
import { getContrastingTextColor } from "@/lib/color-contrast";
const DEFAULT_TOKENS: DesignTokens = {
  typography: {
    bodyFont: "geist",
    headingFont: "geist",
    baseFontSize: 16,
    headingScale: 1.25,
    lineHeight: 1.6,
  },
  colors: {
    primary: "#4F46E5",
    secondary: "#64748B",
    accent: "#06B6D4",
    background: "#FFFFFF",
    surface: "#F8FAFC",
    foreground: "#0F172A",
    muted: "#64748B",
    border: "#E2E8F0",
  },
  spacing: {
    sectionY: 80,
    sectionGap: 64,
    contentGap: 24,
    containerMaxWidth: 1200,
  },
};

export function SiteTheme({
  tokens,
  children,
}: {
  tokens: DesignTokens | null;
  children: ReactNode;
}) {
  const design = tokens ?? DEFAULT_TOKENS;

  const style = {
    "--site-primary": design.colors.primary,
    "--site-secondary": design.colors.secondary,
    "--site-accent": design.colors.accent,
    "--site-background": design.colors.background,
    "--site-surface": design.colors.surface,
    "--site-foreground": design.colors.foreground,
    "--site-muted": design.colors.muted,
    "--site-border": design.colors.border,
    "--site-section-y": `${design.spacing.sectionY}px`,
    "--site-section-gap": `${design.spacing.sectionGap}px`,
    "--site-content-gap": `${design.spacing.contentGap}px`,
    "--site-container-width": `${design.spacing.containerMaxWidth}px`,
    "--site-base-font-size": `${design.typography.baseFontSize}px`,
    "--site-line-height": String(design.typography.lineHeight),
    "--site-primary-foreground": getContrastingTextColor(design.colors.primary),
  } as CSSProperties;

  return (
    <div
      style={style}
      className="min-h-screen bg-[var(--site-background)] text-[var(--site-foreground)]"
    >
      {children}
    </div>
  );
}
