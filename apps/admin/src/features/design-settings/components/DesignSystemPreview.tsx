import type { CSSProperties } from "react";

import type { DesignTokens } from "../api/designSettingsApi";

interface DesignSystemPreviewProps {
  settings: DesignTokens;
}

const fontFamily = (font: DesignTokens["typography"]["bodyFont"]) => {
  switch (font) {
    case "geist":
      return "var(--font-geist-sans), Arial, sans-serif";
    case "inter":
      return "Inter, Arial, sans-serif";
    case "system":
      return "system-ui, sans-serif";
    default:
      return "Arial, sans-serif";
  }
};

export default function DesignSystemPreview({
  settings,
}: DesignSystemPreviewProps) {
  const { typography, colors, spacing } = settings;

  const previewStyle = {
    "--preview-primary": colors.primary,
    "--preview-secondary": colors.secondary,
    "--preview-accent": colors.accent,
    "--preview-background": colors.background,
    "--preview-surface": colors.surface,
    "--preview-foreground": colors.foreground,
    "--preview-muted": colors.muted,
    "--preview-border": colors.border,
    "--preview-body-font": fontFamily(typography.bodyFont),
    "--preview-heading-font": fontFamily(typography.headingFont),
    "--preview-font-size": `${typography.baseFontSize}px`,
    "--preview-heading-scale": typography.headingScale,
    "--preview-line-height": typography.lineHeight,
    "--preview-section-y": `${spacing.sectionY / 2}px`,
    "--preview-section-gap": `${spacing.sectionGap / 2}px`,
    "--preview-content-gap": `${spacing.contentGap / 2}px`,
    "--preview-container-width": `${spacing.containerMaxWidth}px`,
  } as CSSProperties;

  return (
    <section className="grid gap-4 rounded-xl border border-border p-5">
      <div>
        <h2 className="text-lg font-semibold">Live Design Preview</h2>
        <p className="mt-1 text-sm text-muted">
          Preview updates as you edit. It does not publish your changes.
        </p>
      </div>

      <div style={previewStyle} className="overflow-hidden rounded-xl border">
        <div
          style={{
            background: "var(--preview-background)",
            color: "var(--preview-foreground)",
            fontFamily: "var(--preview-body-font)",
            fontSize: "var(--preview-font-size)",
            lineHeight: "var(--preview-line-height)",
          }}
        >
          <div
            style={{
              borderBottom: "1px solid var(--preview-border)",
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <strong style={{ fontFamily: "var(--preview-heading-font)" }}>
              Your Brand
            </strong>

            <span
              style={{
                color: "var(--preview-muted)",
                fontSize: "0.85em",
              }}
            >
              Home · About · Services
            </span>
          </div>

          <div
            style={{
              padding: "var(--preview-section-y) 20px",
              maxWidth: "var(--preview-container-width)",
              marginInline: "auto",
              display: "grid",
              gap: "var(--preview-section-gap)",
            }}
          >
            <div style={{ display: "grid", gap: "var(--preview-content-gap)" }}>
              <span
                style={{
                  color: "var(--preview-secondary)",
                  fontSize: "0.8em",
                  fontWeight: 600,
                }}
              >
                DESIGN SYSTEM SAMPLE
              </span>

              <h3
                style={{
                  margin: 0,
                  fontFamily: "var(--preview-heading-font)",
                  fontSize: `clamp(1.5rem, calc(1rem + 2vw * var(--preview-heading-scale)), 3rem)`,
                  lineHeight: 1.15,
                }}
              >
                Build a consistent digital experience.
              </h3>

              <p
                style={{
                  margin: 0,
                  maxWidth: "58ch",
                  color: "var(--preview-muted)",
                }}
              >
                Typography, colors and spacing work together to create a
                recognizable visual identity across your website.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  style={{
                    background: "var(--preview-primary)",
                    color: "#FFFFFF",
                    border: "1px solid var(--preview-primary)",
                    borderRadius: "8px",
                    padding: "10px 16px",
                    fontWeight: 600,
                  }}
                >
                  Primary action
                </button>

                <button
                  type="button"
                  style={{
                    background: "var(--preview-surface)",
                    color: "var(--preview-foreground)",
                    border: "1px solid var(--preview-border)",
                    borderRadius: "8px",
                    padding: "10px 16px",
                  }}
                >
                  Secondary action
                </button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "var(--preview-content-gap)",
              }}
            >
              {[
                {
                  title: "Typography",
                  description: "Readable text and clear hierarchy.",
                },
                {
                  title: "Theme colors",
                  description: "A coordinated palette for your brand.",
                },
                {
                  title: "Spacing",
                  description: "Comfortable rhythm between sections.",
                },
              ].map((item) => (
                <article
                  key={item.title}
                  style={{
                    background: "var(--preview-surface)",
                    border: "1px solid var(--preview-border)",
                    borderRadius: "12px",
                    padding: "16px",
                    display: "grid",
                    gap: "10px",
                    alignContent: "start",
                  }}
                >
                  <div
                    style={{
                      width: "32px",
                      height: "6px",
                      borderRadius: "99px",
                      background: "var(--preview-accent)",
                    }}
                  />

                  <h4
                    style={{
                      margin: 0,
                      fontFamily: "var(--preview-heading-font)",
                      fontSize: "1.05em",
                    }}
                  >
                    {item.title}
                  </h4>

                  <p
                    style={{
                      margin: 0,
                      color: "var(--preview-muted)",
                      fontSize: "0.85em",
                    }}
                  >
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
