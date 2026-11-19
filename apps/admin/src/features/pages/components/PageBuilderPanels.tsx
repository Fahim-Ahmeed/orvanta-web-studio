"use client";

import { useState } from "react";
import { PageBuilderContentSelectors } from "./PageBuilderContentSelectors";
import { useGetPublicServicesQuery } from "@/features/services/api/serviceApi";
import type { Service } from "@/features/services/types/service.types";
import { useGetMediaByIdQuery } from "@/features/media/api/mediaApi";
import type { MediaItem } from "@/features/media/types/media.types";
import MediaPicker from "@/features/media/components/shared/MediaPicker";
import type { CSSProperties } from "react";
import type { PageSection, PageSEO } from "../api/pagesApi";
import type { DesignTokens } from "@/features/design-settings/api/designSettingsApi";
import {
  SECTION_OPTIONS,
  SECTION_VARIANTS,
  formatLabel,
} from "./page-builder.config";

interface SidebarProps {
  title: string;
  slug: string;
  seo: PageSEO;
  onTitleChange: (value: string) => void;
  onSlugChange: (value: string) => void;
  onSEOChange: (value: PageSEO) => void;
  onAddSection: (type: PageSection["type"]) => void;
}

export function PageBuilderSidebar({
  title,
  slug,
  seo,
  onTitleChange,
  onSlugChange,
  onSEOChange,
  onAddSection,
}: SidebarProps) {
  const [isOGPickerOpen, setIsOGPickerOpen] = useState(false);

  function updateSEO<K extends keyof PageSEO>(key: K, value: PageSEO[K]) {
    onSEOChange({
      ...seo,
      [key]: value,
    });
  }

  function handleOGImageSelect(item: MediaItem) {
    updateSEO("ogImage", item.secureUrl);
    setIsOGPickerOpen(false);
  }

  return (
    <aside className="space-y-4 rounded-xl border border-border p-4">
      <h2 className="font-semibold">Add section</h2>

      <div className="grid grid-cols-2 gap-2 xl:grid-cols-1">
        {SECTION_OPTIONS.map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => onAddSection(option.type)}
            className="rounded-lg border border-border px-3 py-2 text-left text-sm hover:bg-muted"
          >
            <span className="mr-2 text-primary">+</span>
            {option.label}
          </button>
        ))}
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        <h2 className="font-semibold">Page settings</h2>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Page title
          </label>
          <input
            value={title}
            onChange={(event) => onTitleChange(event.target.value)}
            maxLength={150}
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            URL slug
          </label>
          <input
            value={slug}
            onChange={(event) => onSlugChange(event.target.value)}
            maxLength={100}
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-border pt-4">
        <div>
          <h2 className="font-semibold">SEO Settings</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Configure how this page appears in search engines and social media.
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Meta Title
          </label>
          <input
            value={seo.metaTitle}
            onChange={(event) => updateSEO("metaTitle", event.target.value)}
            maxLength={70}
            placeholder="Enter SEO title"
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {seo.metaTitle.length}/70
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Meta Description
          </label>
          <textarea
            value={seo.metaDescription}
            onChange={(event) =>
              updateSEO("metaDescription", event.target.value)
            }
            maxLength={170}
            rows={4}
            placeholder="Describe this page for search engines"
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">
            {seo.metaDescription.length}/170
          </p>
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Canonical URL
          </label>
          <input
            type="url"
            value={seo.canonicalUrl}
            onChange={(event) => updateSEO("canonicalUrl", event.target.value)}
            placeholder="https://www.orvantabd.com/page"
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Open Graph Title
          </label>
          <input
            value={seo.ogTitle}
            onChange={(event) => updateSEO("ogTitle", event.target.value)}
            maxLength={70}
            placeholder="Social sharing title"
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-muted-foreground">
            Open Graph Description
          </label>
          <textarea
            value={seo.ogDescription}
            onChange={(event) => updateSEO("ogDescription", event.target.value)}
            maxLength={200}
            rows={3}
            placeholder="Social sharing description"
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="space-y-3">
          <div>
            <h3 className="text-sm font-medium">Open Graph Image</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Select a social sharing image from the Media Library.
            </p>
          </div>

          {seo.ogImage ? (
            <div className="space-y-2">
              <img
                src={seo.ogImage}
                alt="Open Graph preview"
                className="max-h-48 w-full rounded-lg border border-border object-contain"
              />
              <p className="break-all text-xs text-muted-foreground">
                Selected image
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No social sharing image selected.
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsOGPickerOpen(true)}
              className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
            >
              {seo.ogImage ? "Change image" : "Select from Media Library"}
            </button>

            {seo.ogImage && (
              <button
                type="button"
                onClick={() => updateSEO("ogImage", "")}
                className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/5"
              >
                Remove
              </button>
            )}
          </div>

          <MediaPicker
            isOpen={isOGPickerOpen}
            onClose={() => setIsOGPickerOpen(false)}
            onSelect={handleOGImageSelect}
            resourceType="image"
            title="Select Open Graph Image"
          />
        </div>

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={seo.noIndex}
            onChange={(event) => updateSEO("noIndex", event.target.checked)}
            className="mt-1"
          />
          <span>
            <span className="block font-medium">No Index</span>
            <span className="text-xs text-muted-foreground">
              Ask search engines not to index this page.
            </span>
          </span>
        </label>
      </div>
    </aside>
  );
}

interface PreviewProps {
  title: string;
  slug: string;
  sections: PageSection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (sourceId: string, targetId: string) => void;
  designMode: "published" | "draft";
  onDesignModeChange: (mode: "published" | "draft") => void;
  designSettings: DesignTokens | null;
  isDesignLoading: boolean;
  isDesignError: boolean;
  hasPublishedDesign: boolean;
}

export function PageBuilderPreview({
  title,
  slug,
  sections,
  selectedId,
  onSelect,
  onMove,
  designMode,
  onDesignModeChange,
  designSettings,
  isDesignLoading,
  isDesignError,
  hasPublishedDesign,
}: PreviewProps) {
  const fontFamily = (font: "geist" | "inter" | "system") => {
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

  const colors = designSettings?.colors;
  const typography = designSettings?.typography;
  const spacing = designSettings?.spacing;

  const previewStyle: CSSProperties = {
    backgroundColor: colors?.background ?? "#FFFFFF",
    color: colors?.foreground ?? "#0F172A",
    fontFamily: typography
      ? fontFamily(typography.bodyFont)
      : "Arial, sans-serif",
    fontSize: typography ? `${typography.baseFontSize}px` : "14px",
    lineHeight: typography?.lineHeight ?? 1.5,
  };

  return (
    <main className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Live preview</h2>

        <div className="flex items-center gap-2">
          <label
            htmlFor="page-builder-design-mode"
            className="text-xs text-muted-foreground"
          >
            Design
          </label>

          <select
            id="page-builder-design-mode"
            value={designMode}
            onChange={(event) =>
              onDesignModeChange(event.target.value as "published" | "draft")
            }
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <span className="text-xs text-muted-foreground">
            {sections.length} sections
          </span>
        </div>
      </div>

      {isDesignLoading ? (
        <p className="rounded-lg border border-border p-3 text-sm text-muted-foreground">
          Loading design settings...
        </p>
      ) : isDesignError ? (
        <p className="rounded-lg border border-red-300 p-3 text-sm text-red-600">
          Could not load design settings. Refresh and try again.
        </p>
      ) : designMode === "published" && !hasPublishedDesign ? (
        <p className="rounded-lg border border-amber-300 p-3 text-sm">
          No published design exists yet. Select Draft to preview draft tokens.
        </p>
      ) : null}

      <div
        className="min-h-[600px] overflow-hidden rounded-xl border"
        style={{
          ...previewStyle,
          borderColor: colors?.border ?? "#E2E8F0",
        }}
      >
        <div
          className="border-b px-5 py-4"
          style={{ borderColor: colors?.border ?? "#E2E8F0" }}
        >
          <span
            className="text-sm font-bold"
            style={{
              fontFamily: typography
                ? fontFamily(typography.headingFont)
                : undefined,
            }}
          >
            {title || "Untitled page"}
          </span>

          <span
            className="ml-3 text-xs"
            style={{ color: colors?.muted ?? "#64748B" }}
          >
            /{slug}
          </span>
        </div>

        {sections.length === 0 ? (
          <div
            className="flex min-h-[480px] items-center justify-center p-8 text-center"
            style={{
              backgroundColor: colors?.background ?? "#FFFFFF",
            }}
          >
            <div>
              <p className="font-medium">Your page is empty</p>
              <p
                className="mt-2 text-sm"
                style={{ color: colors?.muted ?? "#64748B" }}
              >
                Add a section from the left panel to begin.
              </p>
            </div>
          </div>
        ) : (
          <div
            className="grid"
            style={{
              padding: `${(spacing?.sectionGap ?? 24) / 2}px`,
              gap: `${(spacing?.sectionGap ?? 24) / 2}px`,
            }}
          >
            <div
              className="mx-auto grid w-full"
              style={{
                maxWidth: `${spacing?.containerMaxWidth ?? 1200}px`,
                gap: `${spacing?.contentGap ?? 24}px`,
              }}
            >
              {sections.map((section, index) => {
                const heading =
                  typeof section.settings.heading === "string"
                    ? section.settings.heading
                    : formatLabel(section.type);

                const description =
                  typeof section.settings.description === "string"
                    ? section.settings.description
                    : "";

                const isHero = section.type === "hero";
                const isCta = section.type === "cta";
                const selected = selectedId === section.id;

                return (
                  <section
                    key={section.id}
                    onDragOver={(event) => {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      event.stopPropagation();

                      const sourceId = event.dataTransfer.getData("text/plain");

                      if (sourceId) {
                        onMove(sourceId, section.id);
                      }
                    }}
                    onClick={() => onSelect(section.id)}
                    className={`cursor-pointer rounded-lg border p-6 transition ${
                      !section.enabled ? "opacity-40" : ""
                    }`}
                    style={{
                      backgroundColor: isHero
                        ? (colors?.primary ?? "#0F172A")
                        : isCta
                          ? (colors?.surface ?? "#F1F5F9")
                          : (colors?.background ?? "#FFFFFF"),
                      color: isHero
                        ? "#FFFFFF"
                        : (colors?.foreground ?? "#0F172A"),
                      borderColor: selected
                        ? (colors?.primary ?? "#3B82F6")
                        : (colors?.border ?? "#E2E8F0"),
                      outline: selected
                        ? `2px solid ${colors?.primary ?? "#3B82F6"}`
                        : "none",
                      outlineOffset: selected ? "2px" : undefined,
                      paddingBlock: `${Math.max(
                        12,
                        (spacing?.sectionY ?? 48) / 2,
                      )}px`,
                    }}
                  >
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <span className="text-xs font-medium uppercase tracking-wider opacity-60">
                        {index + 1}. {formatLabel(section.type)}
                      </span>

                      <span
                        draggable
                        onDragStart={(event) => {
                          event.stopPropagation();
                          event.dataTransfer.setData("text/plain", section.id);
                          event.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={(event) => event.stopPropagation()}
                        className="cursor-grab select-none rounded border border-current/20 px-2 py-1 text-xs opacity-70 active:cursor-grabbing"
                        title="Drag to reorder"
                      >
                        Drag
                      </span>
                    </div>

                    <h3
                      className="text-xl font-semibold"
                      style={{
                        fontFamily: typography
                          ? fontFamily(typography.headingFont)
                          : undefined,
                        fontSize: typography
                          ? `${typography.baseFontSize * typography.headingScale}px`
                          : undefined,
                      }}
                    >
                      {heading || formatLabel(section.type)}
                    </h3>

                    {description && (
                      <p
                        className="mt-3 max-w-xl text-sm"
                        style={{
                          color: isHero
                            ? "rgba(255,255,255,0.75)"
                            : (colors?.muted ?? "#64748B"),
                        }}
                      >
                        {description}
                      </p>
                    )}

                    {section.type === "highlights" &&
                      Array.isArray(section.settings.items) && (
                        <div
                          className={
                            section.variant === "inline"
                              ? "mt-5 flex flex-wrap gap-2"
                              : "mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                          }
                        >
                          {(section.settings.items as string[])
                            .filter(
                              (item) => typeof item === "string" && item.trim(),
                            )
                            .slice(0, 8)
                            .map((item, itemIndex) =>
                              section.variant === "inline" ? (
                                <div
                                  key={`${item}-${itemIndex}`}
                                  className="flex min-w-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium"
                                  style={{
                                    borderColor: colors?.border ?? "#E2E8F0",
                                  }}
                                >
                                  <span
                                    className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                                    style={{
                                      backgroundColor:
                                        colors?.surface ?? "#F1F5F9",
                                      color: colors?.primary ?? "#2563EB",
                                    }}
                                  >
                                    {itemIndex + 1}
                                  </span>
                                  <span className="break-words">{item}</span>
                                </div>
                              ) : (
                                <article
                                  key={`${item}-${itemIndex}`}
                                  className="min-w-0 rounded-xl border p-4"
                                  style={{
                                    borderColor: colors?.border ?? "#E2E8F0",
                                    backgroundColor:
                                      colors?.surface ?? "#F8FAFC",
                                  }}
                                >
                                  <span
                                    className="mb-3 flex size-8 items-center justify-center rounded-lg text-xs font-bold"
                                    style={{
                                      backgroundColor:
                                        colors?.background ?? "#FFFFFF",
                                      color: colors?.primary ?? "#2563EB",
                                    }}
                                  >
                                    {String(itemIndex + 1).padStart(2, "0")}
                                  </span>
                                  <p className="break-words text-sm font-semibold">
                                    {item}
                                  </p>
                                  <div
                                    className="mt-3 h-1 w-12 rounded-full"
                                    style={{
                                      backgroundColor:
                                        colors?.primary ?? "#2563EB",
                                    }}
                                  />
                                </article>
                              ),
                            )}
                        </div>
                      )}

                    {section.type === "about" && (
                      <div
                        className={
                          section.variant === "editorial"
                            ? "mt-5 grid gap-4"
                            : "mt-5 grid gap-4 sm:grid-cols-2"
                        }
                      >
                        <div className="min-w-0">
                          <div
                            className="h-2 w-20 rounded-full"
                            style={{
                              backgroundColor: colors?.primary ?? "#2563EB",
                            }}
                          />
                          <div className="mt-4 space-y-2">
                            <div
                              className="h-2 w-full max-w-md rounded-full opacity-20"
                              style={{
                                backgroundColor:
                                  colors?.foreground ?? "#0F172A",
                              }}
                            />
                            <div
                              className="h-2 w-5/6 rounded-full opacity-20"
                              style={{
                                backgroundColor:
                                  colors?.foreground ?? "#0F172A",
                              }}
                            />
                            <div
                              className="h-2 w-2/3 rounded-full opacity-20"
                              style={{
                                backgroundColor:
                                  colors?.foreground ?? "#0F172A",
                              }}
                            />
                          </div>
                        </div>
                        <div
                          className={
                            section.variant === "editorial"
                              ? "mt-2 aspect-[16/5] rounded-xl border border-dashed"
                              : "aspect-[4/3] rounded-xl border border-dashed"
                          }
                          style={{
                            borderColor: colors?.border ?? "#CBD5E1",
                            backgroundColor: colors?.surface ?? "#F8FAFC",
                          }}
                        >
                          <div className="flex h-full items-center justify-center text-xs opacity-60">
                            Media preview
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2">
                      <span className="rounded-full border border-current/20 px-2 py-1 text-xs">
                        {section.variant}
                      </span>
                      <span className="rounded-full border border-current/20 px-2 py-1 text-xs">
                        {section.enabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        This is an editor preview, not the final customer-site renderer.
      </p>
    </main>
  );
}

function StringArrayField({
  value,
  maxItems,
  onChange,
}: {
  value: unknown[];
  maxItems?: number;
  onChange: (items: string[]) => void;
}) {
  const serializedValue = value
    .filter((item): item is string => typeof item === "string")
    .join("\n");

  const [draftValue, setDraftValue] = useState(serializedValue);
  const [lastCommittedValue, setLastCommittedValue] = useState(serializedValue);

  if (serializedValue !== lastCommittedValue) {
    setLastCommittedValue(serializedValue);
    setDraftValue(serializedValue);
  }

  function handleChange(nextValue: string) {
    const lines = nextValue.split("\n");

    if (maxItems !== undefined && lines.length > maxItems) {
      return;
    }

    setDraftValue(nextValue);

    const items = lines.map((item) => item.trim()).filter(Boolean);

    onChange(items);
  }

  function handleBlur() {
    const items = draftValue
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, maxItems ?? Infinity);

    const normalizedValue = items.join("\n");

    setDraftValue(normalizedValue);
    setLastCommittedValue(normalizedValue);
    onChange(items);
  }

  return (
    <textarea
      value={draftValue}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={handleBlur}
      rows={4}
      className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
    />
  );
}

interface SettingsProps {
  section: PageSection | null;
  onUpdateSection: (id: string, changes: Partial<PageSection>) => void;
  onUpdateSetting: (key: string, value: unknown) => void;
  onRemoveSection: (id: string) => void;
}

export function PageBuilderSettings({
  section,
  onUpdateSection,
  onUpdateSetting,
  onRemoveSection,
}: SettingsProps) {
  if (!section) {
    return (
      <aside className="space-y-4 rounded-xl border border-border p-4">
        <h2 className="font-semibold">Section settings</h2>
        <p className="text-sm text-muted-foreground">
          Select a section in the preview to edit its settings.
        </p>
      </aside>
    );
  }

  return (
    <aside className="space-y-4 rounded-xl border border-border p-4">
      <h2 className="font-semibold">Section settings</h2>

      <div>
        <p className="text-xs text-muted-foreground">Section type</p>
        <p className="mt-1 font-medium">{formatLabel(section.type)}</p>
      </div>

      <label className="flex items-center justify-between gap-3 text-sm">
        <span>Visible on page</span>
        <input
          type="checkbox"
          checked={section.enabled}
          onChange={(event) =>
            onUpdateSection(section.id, { enabled: event.target.checked })
          }
        />
      </label>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Layout variant
        </label>
        <select
          value={section.variant}
          onChange={(event) =>
            onUpdateSection(section.id, { variant: event.target.value })
          }
          className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
        >
          {SECTION_VARIANTS[section.type].map((variant) => (
            <option key={variant} value={variant}>
              {formatLabel(variant)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs text-muted-foreground">
          Animation
        </label>
        <select
          value={section.animationPreset}
          onChange={(event) =>
            onUpdateSection(section.id, {
              animationPreset: event.target.value,
            })
          }
          className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
        >
          {["none", "fade", "fade-up", "slide-left", "slide-right", "zoom"].map(
            (preset) => (
              <option key={preset} value={preset}>
                {formatLabel(preset)}
              </option>
            ),
          )}
        </select>
      </div>

      {section.type === "services" && (
        <ServicesSelector section={section} onUpdateSetting={onUpdateSetting} />
      )}
      {(section.type === "hero" || section.type === "about") && (
        <SectionMediaField
          key={section.id}
          mediaId={
            typeof section.settings.mediaId === "string"
              ? section.settings.mediaId
              : ""
          }
          onUpdateSetting={onUpdateSetting}
        />
      )}
      <PageBuilderContentSelectors
        section={section}
        onUpdateSetting={(_sectionId, key, value) =>
          onUpdateSetting(key, value)
        }
      />
      <div className="space-y-3 border-t border-border pt-4">
        <h3 className="text-sm font-medium">Content</h3>

        {Object.entries(section.settings).map(([key, value]) => {
          if (section.type === "about" && key === "usePublishedAbout") {
            return null;
          }

          if (
            [
              "serviceIds",
              "skillIds",
              "projectIds",
              "stepIds",
              "experienceIds",
              "statisticIds",
              "clientPartnerIds",
              "testimonialIds",
              "faqIds",
            ].includes(key)
          ) {
            return null;
          }

          if (Array.isArray(value)) {
            const maxItems =
              section.type === "highlights" && key === "items" ? 8 : undefined;

            return (
              <div key={key}>
                <label className="mb-1 block text-xs text-muted-foreground">
                  {formatLabel(key)} (one item per line
                  {maxItems ? `, maximum ${maxItems} items` : ""})
                </label>

                <StringArrayField
                  value={value}
                  maxItems={maxItems}
                  onChange={(items) => onUpdateSetting(key, items)}
                />
              </div>
            );
          }

          if (typeof value === "boolean") {
            return (
              <label
                key={key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span>{formatLabel(key)}</span>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(event) =>
                    onUpdateSetting(key, event.target.checked)
                  }
                />
              </label>
            );
          }

          if (typeof value === "number") {
            const numberLimits =
              key === "columns" &&
              ["services", "projects", "statistics"].includes(section.type)
                ? { min: 1, max: 4 }
                : section.type === "clients-partners" && key === "columns"
                  ? { min: 1, max: 6 }
                  : section.type === "projects" && key === "itemLimit"
                    ? { min: 1, max: 12 }
                    : section.type === "experience" && key === "itemLimit"
                      ? { min: 1, max: 20 }
                      : section.type === "testimonials" && key === "itemLimit"
                        ? { min: 1, max: 12 }
                        : null;
            return (
              <div key={key}>
                <label className="mb-1 block text-xs text-muted-foreground">
                  {formatLabel(key)}
                </label>

                <input
                  type="number"
                  min={numberLimits?.min}
                  max={numberLimits?.max}
                  value={value}
                  onChange={(event) =>
                    onUpdateSetting(key, Number(event.target.value))
                  }
                  className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
                />
              </div>
            );
          }

          if (typeof value === "string") {
            const isLongText =
              key.toLowerCase().includes("description") ||
              key.toLowerCase().includes("content");
            const enumOptions =
              section.type === "hero" && key === "backgroundStyle"
                ? [
                    { value: "dark", label: "Dark" },
                    { value: "surface", label: "Surface" },
                    { value: "gradient", label: "Gradient" },
                  ]
                : section.type === "hero" && key === "textAlignment"
                  ? [
                      { value: "left", label: "Left" },
                      { value: "center", label: "Center" },
                    ]
                  : null;
            return (
              <div key={key}>
                <label className="mb-1 block text-xs text-muted-foreground">
                  {formatLabel(key)}
                </label>

                {enumOptions ? (
                  <select
                    value={value}
                    onChange={(event) =>
                      onUpdateSetting(key, event.target.value)
                    }
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {enumOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : isLongText ? (
                  <textarea
                    value={value}
                    onChange={(event) =>
                      onUpdateSetting(key, event.target.value)
                    }
                    rows={4}
                    className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
                  />
                ) : (
                  <input
                    value={value}
                    onChange={(event) =>
                      onUpdateSetting(key, event.target.value)
                    }
                    className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
                  />
                )}
              </div>
            );
          }

          return null;
        })}
      </div>

      <button
        type="button"
        onClick={() => onRemoveSection(section.id)}
        className="w-full rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/5"
      >
        Remove section
      </button>
    </aside>
  );
}

function SectionMediaField({
  mediaId,
  onUpdateSetting,
}: {
  mediaId: string;
  onUpdateSetting: (key: string, value: unknown) => void;
}) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const { data, isLoading, isError } = useGetMediaByIdQuery(mediaId, {
    skip: !mediaId,
  });
  const media = !mediaId
    ? null
    : selectedMedia?._id === mediaId
      ? selectedMedia
      : data?.media?._id === mediaId
        ? data.media
        : null;
  function handleSelect(item: MediaItem) {
    setSelectedMedia(item);
    onUpdateSetting("mediaId", item._id);
    setIsPickerOpen(false);
  }

  function handleRemove() {
    setSelectedMedia(null);
    onUpdateSetting("mediaId", "");
  }

  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <div>
        <h3 className="text-sm font-medium">Section image</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Select an image from the Media Library.
        </p>
      </div>

      {media ? (
        <div className="space-y-2">
          <img
            src={media.secureUrl}
            alt={media.altText || media.displayName || "Selected image"}
            className="max-h-48 w-full rounded-lg border border-border object-contain"
          />
          <p className="break-words text-xs text-muted-foreground">
            {media.displayName || media.originalFilename}
          </p>
        </div>
      ) : isLoading ? (
        <p className="text-sm text-muted-foreground">
          Loading selected image...
        </p>
      ) : isError && mediaId ? (
        <p className="text-sm text-destructive">
          Could not load the selected image. Try selecting it again.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">No image selected.</p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setIsPickerOpen(true)}
          className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
        >
          {mediaId ? "Change image" : "Select image"}
        </button>

        {mediaId && (
          <button
            type="button"
            onClick={handleRemove}
            className="rounded-lg border border-destructive/40 px-3 py-2 text-sm text-destructive hover:bg-destructive/5"
          >
            Remove image
          </button>
        )}
      </div>

      <MediaPicker
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={handleSelect}
        resourceType="image"
        title="Select section image"
      />
    </div>
  );
}

function ServicesSelector({
  section,
  onUpdateSetting,
}: {
  section: PageSection;
  onUpdateSetting: (key: string, value: unknown) => void;
}) {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useGetPublicServicesQuery(page);

  const selectedIds = Array.isArray(section.settings.serviceIds)
    ? (section.settings.serviceIds as string[])
    : [];

  function toggleService(serviceId: string, checked: boolean) {
    const nextIds = checked
      ? [...new Set([...selectedIds, serviceId])]
      : selectedIds.filter((id) => id !== serviceId);

    onUpdateSetting("serviceIds", nextIds);
  }

  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
      <div>
        <h3 className="text-sm font-medium">Select published services</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Choose services managed in the Services module.
        </p>
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading services...</p>
      )}

      {isError && (
        <p className="text-sm text-destructive">
          Could not load published services.
        </p>
      )}

      {!isLoading && !isError && data?.services.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No published services found.
        </p>
      )}

      <div className="max-h-64 space-y-2 overflow-y-auto">
        {data?.services.map((service: Service) => (
          <label
            key={service._id}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-2"
          >
            <input
              type="checkbox"
              checked={selectedIds.includes(service._id)}
              onChange={(event) =>
                toggleService(service._id, event.target.checked)
              }
              className="mt-1"
            />
            <span className="min-w-0">
              <span className="block text-sm font-medium">{service.title}</span>
              <span className="block text-xs text-muted-foreground">
                {service.slug}
              </span>
            </span>
          </label>
        ))}
      </div>

      {data?.pagination && (
        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
            className="rounded-md border border-border px-3 py-1.5 text-xs disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-xs text-muted-foreground">
            Page {data.pagination.page} of{" "}
            {Math.max(1, data.pagination.totalPages)}
          </span>

          <button
            type="button"
            disabled={page >= data.pagination.totalPages}
            onClick={() => setPage((current) => current + 1)}
            className="rounded-md border border-border px-3 py-1.5 text-xs disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Selected: {selectedIds.length}
      </p>
    </div>
  );
}
