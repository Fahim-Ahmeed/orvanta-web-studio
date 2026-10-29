"use client";

import { useState } from "react";
import { toast } from "sonner";
import DesignSystemPreview from "@/features/design-settings/components/DesignSystemPreview";
import {
  useGetDesignSettingsQuery,
  useUpdateDesignSettingsDraftMutation,
  usePublishDesignSettingsMutation,
  useUnpublishDesignSettingsMutation,
  type DesignTokens,
  type SiteSettings,
} from "@/features/design-settings/api/designSettingsApi";
import SiteSettingsEditor from "@/features/design-settings/components/SiteSettingsEditor";
const DEFAULT_SITE_SETTINGS: SiteSettings = {
  homepageSlug: "hero",
  navigation: {
    brandName: "Orvanta",
    logoUrl: "",
    visible: true,
    items: [],
  },
  footer: {
    visible: true,
    description: "",
    copyrightText: "© {year} Orvanta. All rights reserved.",
    columns: [],
    socialLinks: [],
  },
  contactWidget: {
    enabled: true,
    title: "Contact us",
    style: "expand",
    scope: "all",
    position: "bottom-right",
    items: [
      {
        id: "whatsapp",
        type: "whatsapp",
        label: "WhatsApp",
        target: "",
        visible: true,
        displayOrder: 0,
      },
      {
        id: "phone",
        type: "phone",
        label: "Call us",
        target: "",
        visible: true,
        displayOrder: 1,
      },
      {
        id: "email",
        type: "email",
        label: "Email",
        target: "",
        visible: true,
        displayOrder: 2,
      },
      {
        id: "messenger",
        type: "messenger",
        label: "Messenger",
        target: "",
        visible: true,
        displayOrder: 3,
      },
      {
        id: "custom",
        type: "custom",
        label: "Contact",
        target: "",
        visible: true,
        displayOrder: 4,
      },
    ],
  },
};
function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="font-medium">{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full rounded-lg border border-border bg-background px-3 py-2"
      />
    </label>
  );
}

export default function DesignSystemPage() {
  const { data, isLoading, isError } = useGetDesignSettingsQuery();
  const [updateDraft, { isLoading: isSaving }] =
    useUpdateDesignSettingsDraftMutation();
  const [publishSettings, { isLoading: isPublishing }] =
    usePublishDesignSettingsMutation();
  const [unpublishSettings, { isLoading: isUnpublishing }] =
    useUnpublishDesignSettingsMutation();

  const [settings, setSettings] = useState<DesignTokens | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const currentSettings = settings ?? data?.data.draftSettings;
  const currentSiteSettings =
    siteSettings ?? data?.data.draftSiteSettings ?? DEFAULT_SITE_SETTINGS;
  function updateGroup<
    K extends keyof DesignTokens,
    F extends keyof DesignTokens[K],
  >(group: K, field: F, value: DesignTokens[K][F]) {
    if (!currentSettings) return;

    setSettings({
      ...currentSettings,
      [group]: {
        ...currentSettings[group],
        [field]: value,
      },
    });
  }

  async function handleSave() {
    if (!currentSettings) return;

    try {
      await updateDraft({
        settings: currentSettings,
        siteSettings: currentSiteSettings,
      }).unwrap();

      setSettings(null);
      setSiteSettings(null);
      toast.success("Design settings draft saved.");
    } catch {
      toast.error("Could not save design settings.");
    }
  }

  async function handlePublish() {
    try {
      await publishSettings().unwrap();
      setSettings(null);
      setSiteSettings(null);
      toast.success("Design settings published.");
    } catch {
      toast.error("Could not publish design settings.");
    }
  }

  async function handleUnpublish() {
    try {
      await unpublishSettings().unwrap();
      setSettings(null);
      setSiteSettings(null);
      toast.success("Design settings unpublished.");
    } catch {
      toast.error("Could not unpublish design settings.");
    }
  }

  if (isLoading) {
    return <p className="p-6 text-sm text-muted">Loading design settings...</p>;
  }

  if (isError || !data?.data || !currentSettings) {
    return (
      <p className="p-6 text-sm text-red-600">
        Could not load design settings. Please refresh and try again.
      </p>
    );
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-6 p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Global Design System</h1>
          <p className="mt-2 text-sm text-muted">
            Configure typography, theme colors, and layout spacing.
          </p>
        </div>

        <span className="rounded-full border border-border px-3 py-1 text-sm">
          Status: {data.data.status}
        </span>
      </header>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <h2 className="text-lg font-semibold">Typography</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {(["bodyFont", "headingFont"] as const).map((field) => (
            <label key={field} className="grid gap-2 text-sm">
              <span className="font-medium">
                {field === "bodyFont" ? "Body font" : "Heading font"}
              </span>
              <select
                value={currentSettings.typography[field]}
                onChange={(event) =>
                  updateGroup(
                    "typography",
                    field,
                    event.target.value as "geist" | "inter" | "system",
                  )
                }
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                <option value="geist">Geist</option>
                <option value="inter">Inter</option>
                <option value="system">System</option>
              </select>
            </label>
          ))}

          <NumberField
            label="Base font size (px)"
            value={currentSettings.typography.baseFontSize}
            min={12}
            max={20}
            onChange={(value) =>
              updateGroup("typography", "baseFontSize", value)
            }
          />

          <NumberField
            label="Heading scale"
            value={currentSettings.typography.headingScale}
            min={1.1}
            max={1.5}
            step={0.05}
            onChange={(value) =>
              updateGroup("typography", "headingScale", value)
            }
          />

          <NumberField
            label="Line height"
            value={currentSettings.typography.lineHeight}
            min={1.2}
            max={2}
            step={0.1}
            onChange={(value) => updateGroup("typography", "lineHeight", value)}
          />
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <h2 className="text-lg font-semibold">Theme colors</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["primary", "Primary"],
              ["secondary", "Secondary"],
              ["accent", "Accent"],
              ["background", "Background"],
              ["surface", "Surface"],
              ["foreground", "Foreground"],
              ["muted", "Muted"],
              ["border", "Border"],
            ] as const
          ).map(([field, label]) => (
            <label key={field} className="grid gap-2 text-sm">
              <span className="font-medium">{label}</span>
              <div className="flex gap-3">
                <input
                  type="color"
                  value={currentSettings.colors[field]}
                  onChange={(event) =>
                    updateGroup("colors", field, event.target.value)
                  }
                  aria-label={`${label} color picker`}
                  className="h-10 w-12 cursor-pointer rounded border border-border"
                />
                <input
                  type="text"
                  value={currentSettings.colors[field]}
                  onChange={(event) =>
                    updateGroup("colors", field, event.target.value)
                  }
                  maxLength={7}
                  className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
            </label>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <h2 className="text-lg font-semibold">Spacing & layout</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Section vertical padding (px)"
            value={currentSettings.spacing.sectionY}
            min={0}
            max={160}
            onChange={(value) => updateGroup("spacing", "sectionY", value)}
          />

          <NumberField
            label="Section gap (px)"
            value={currentSettings.spacing.sectionGap}
            min={0}
            max={160}
            onChange={(value) => updateGroup("spacing", "sectionGap", value)}
          />

          <NumberField
            label="Content gap (px)"
            value={currentSettings.spacing.contentGap}
            min={0}
            max={96}
            onChange={(value) => updateGroup("spacing", "contentGap", value)}
          />

          <NumberField
            label="Container max width (px)"
            value={currentSettings.spacing.containerMaxWidth}
            min={800}
            max={1800}
            onChange={(value) =>
              updateGroup("spacing", "containerMaxWidth", value)
            }
          />
        </div>
      </section>
      <SiteSettingsEditor
        value={currentSiteSettings}
        onChange={setSiteSettings}
      />
      <DesignSystemPreview settings={currentSettings} />
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-5">
        <div className="text-sm text-muted">
          {data.data.publishedSnapshot
            ? `Published version ${data.data.publishedSnapshot.version}`
            : "No published design settings yet"}
        </div>

        <div className="flex flex-wrap gap-2">
          {data.data.status === "published" && (
            <button
              type="button"
              disabled={isUnpublishing || isSaving || isPublishing}
              onClick={handleUnpublish}
              className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
            >
              {isUnpublishing ? "Unpublishing..." : "Unpublish"}
            </button>
          )}

          <button
            type="button"
            disabled={isSaving || isPublishing || isUnpublishing}
            onClick={handleSave}
            className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            disabled={isSaving || isPublishing || isUnpublishing}
            onClick={handlePublish}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {isPublishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </section>
    </div>
  );
}
