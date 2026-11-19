"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  useGetDesignSettingsQuery,
  type DesignTokens,
} from "@/features/design-settings/api/designSettingsApi";

import {
  useUpdatePageDraftMutation,
  type Page,
  type PageSection,
  type PageSEO,
  DEFAULT_PAGE_SEO,
} from "../api/pagesApi";

import {
  PageBuilderPreview,
  PageBuilderSettings,
  PageBuilderSidebar,
} from "./PageBuilderPanels";

import { SECTION_OPTIONS } from "./page-builder.config";

interface PageBuilderEditorProps {
  page: Page;
}

function normalizeSectionIds(
  input: PageSection[],
  prefix: string,
): PageSection[] {
  const reserved = new Set(
    input
      .map((section) => section.id)
      .filter((id): id is string => Boolean(id)),
  );

  const seen = new Set<string>();

  return input.map((section, index) => {
    const currentId = section.id;

    if (currentId && !seen.has(currentId)) {
      seen.add(currentId);
      return { ...section, displayOrder: index };
    }

    let suffix = index;
    let newId = `section_${prefix}_recovered_${suffix}`;

    while (reserved.has(newId) || seen.has(newId)) {
      suffix += 1;
      newId = `section_${prefix}_recovered_${suffix}`;
    }

    reserved.add(newId);
    seen.add(newId);

    return {
      ...section,
      id: newId,
      displayOrder: index,
    };
  });
}

export default function PageBuilderEditor({ page }: PageBuilderEditorProps) {
  const {
    data: designData,
    isLoading: isDesignLoading,
    isError: isDesignError,
  } = useGetDesignSettingsQuery();

  const [designMode, setDesignMode] = useState<"published" | "draft">(
    "published",
  );

  const designSettings: DesignTokens | null =
    designMode === "draft"
      ? (designData?.data.draftSettings ?? null)
      : (designData?.data.publishedSnapshot?.settings ?? null);

  const router = useRouter();
  const idPrefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const nextSectionId = useRef(0);

  const [title, setTitle] = useState(() => page.title);
  const [slug, setSlug] = useState(() => page.slug);

  const [seo, setSEO] = useState<PageSEO>(() => ({
    ...DEFAULT_PAGE_SEO,
    ...(page.draftSEO ?? {}),
  }));

  const [sections, setSections] = useState<PageSection[]>(() =>
    normalizeSectionIds(page.draftSections ?? [], idPrefix),
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [updatePageDraft, { isLoading: isSaving }] =
    useUpdatePageDraftMutation();

  const selectedSection =
    sections.find((section) => section.id === selectedId) ?? null;

  function createUniqueSectionId(currentSections: PageSection[]) {
    let candidate = "";

    do {
      candidate = `section_${idPrefix}_${nextSectionId.current++}`;
    } while (currentSections.some((section) => section.id === candidate));

    return candidate;
  }

  function addSection(type: PageSection["type"]) {
    const definition = SECTION_OPTIONS.find((option) => option.type === type);

    if (!definition) return;

    const sectionId = createUniqueSectionId(sections);

    const newSection: PageSection = {
      id: sectionId,
      type,
      enabled: true,
      displayOrder: sections.length,
      variant: definition.variant,
      animationPreset: "fade-up",
      settings: { ...definition.settings },
    };

    setSections((current) => [
      ...current,
      { ...newSection, displayOrder: current.length },
    ]);

    setSelectedId(sectionId);
  }

  function updateSection(sectionId: string, changes: Partial<PageSection>) {
    setSections((current) =>
      current.map((section) =>
        section.id === sectionId ? { ...section, ...changes } : section,
      ),
    );
  }

  function updateSetting(key: string, value: unknown) {
    if (!selectedSection) return;

    updateSection(selectedSection.id, {
      settings: {
        ...selectedSection.settings,
        [key]: value,
      },
    });
  }

  function moveSection(sourceId: string, targetId: string) {
    if (!sourceId || !targetId || sourceId === targetId) return;

    setSections((current) => {
      const sourceIndex = current.findIndex(
        (section) => section.id === sourceId,
      );

      const targetIndex = current.findIndex(
        (section) => section.id === targetId,
      );

      if (sourceIndex < 0 || targetIndex < 0) return current;

      const reordered = [...current];
      const [moved] = reordered.splice(sourceIndex, 1);

      reordered.splice(targetIndex, 0, moved);

      return reordered.map((section, index) => ({
        ...section,
        displayOrder: index,
      }));
    });
  }

  function removeSection(sectionId: string) {
    setSections((current) =>
      current
        .filter((section) => section.id !== sectionId)
        .map((section, index) => ({
          ...section,
          displayOrder: index,
        })),
    );

    setSelectedId((current) => (current === sectionId ? null : current));
  }

  async function saveDraft() {
    if (!title.trim() || !slug.trim()) {
      toast.error("Page title and slug are required.");
      return;
    }

    const uniqueSections = normalizeSectionIds(sections, idPrefix);

    try {
      await updatePageDraft({
        id: page._id,
        body: {
          title: title.trim(),
          slug: slug.trim(),
          status: "draft",
          sections: uniqueSections.map((section, index) => ({
            ...section,
            displayOrder: index,
          })),
          seo,
        },
      }).unwrap();

      setSections(uniqueSections);

      toast.success("Page content and SEO settings saved successfully.");

      router.push("/dashboard/pages");
    } catch {
      toast.error(
        "Could not save the draft. Check the page content and SEO settings.",
      );
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <button
            type="button"
            onClick={() => router.push("/dashboard/pages")}
            className="mb-2 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back to Pages
          </button>

          <h1 className="text-2xl font-semibold">Page Builder</h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Arrange sections, edit content and configure SEO.
          </p>
        </div>

        <button
          type="button"
          onClick={saveDraft}
          disabled={isSaving}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {isSaving ? "Saving..." : "Save draft"}
        </button>
      </header>

      <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_280px]">
        <PageBuilderSidebar
          title={title}
          slug={slug}
          seo={seo}
          onTitleChange={setTitle}
          onSlugChange={setSlug}
          onSEOChange={setSEO}
          onAddSection={addSection}
        />

        <PageBuilderPreview
          title={title}
          slug={slug}
          sections={sections}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onMove={moveSection}
          designMode={designMode}
          onDesignModeChange={setDesignMode}
          designSettings={designSettings}
          isDesignLoading={isDesignLoading}
          isDesignError={isDesignError}
          hasPublishedDesign={Boolean(designData?.data.publishedSnapshot)}
        />

        <PageBuilderSettings
          section={selectedSection}
          onUpdateSection={updateSection}
          onUpdateSetting={updateSetting}
          onRemoveSection={removeSection}
        />
      </div>
    </div>
  );
}
