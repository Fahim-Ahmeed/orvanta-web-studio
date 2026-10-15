"use client";

import { useState, type FormEvent } from "react";
import ServiceIconPicker from "./ServiceIconPicker";
import FormField from "../../../components/form/FormField";
import MediaPicker from "../../media/components/shared/MediaPicker";
import type { MediaItem } from "../../media/types/media.types";
import type { ServiceInput } from "../types/service.types";

interface ServiceFormProps {
  form: ServiceInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof ServiceInput>(
    field: K,
    value: ServiceInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function ServiceForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: ServiceFormProps) {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  function handleMediaSelect(media: MediaItem) {
    setSelectedMedia(media);
    onFieldChange("mediaAssetId", media._id);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="service-title"
            label="Service Title"
            name="title"
            value={form.title}
            maxLength={150}
            onChange={(event) => {
              const title = event.target.value;
              onFieldChange("title", title);

              if (!isEditing) {
                onFieldChange(
                  "slug",
                  title
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-|-$/g, ""),
                );
              }
            }}
            required
          />

          <FormField
            id="service-slug"
            label="URL Slug"
            name="slug"
            value={form.slug}
            maxLength={160}
            onChange={(event) =>
              onFieldChange(
                "slug",
                event.target.value.toLowerCase().replace(/\s+/g, "-"),
              )
            }
            hint="Lowercase letters, numbers, and single hyphens only."
            required
          />

          <ServiceIconPicker
            value={form.icon}
            onChange={(value) => onFieldChange("icon", value)}
          />

          <FormField
            id="service-display-order"
            label="Display Order"
            name="displayOrder"
            type="number"
            min={0}
            step={1}
            value={String(form.displayOrder)}
            onChange={(event) =>
              onFieldChange(
                "displayOrder",
                event.target.value === "" ? 0 : Number(event.target.value),
              )
            }
            required
          />

          <FormField
            id="service-status"
            label="Publication Status"
            as="select"
            name="status"
            value={form.status}
            onChange={(event) =>
              onFieldChange(
                "status",
                event.target.value as ServiceInput["status"],
              )
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </FormField>
        </div>

        <FormField
          id="service-description"
          label="Description"
          as="textarea"
          name="description"
          value={form.description}
          maxLength={5000}
          rows={5}
          onChange={(event) => onFieldChange("description", event.target.value)}
          required
        />

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Service Media
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {selectedMedia
                  ? selectedMedia.displayName ||
                    selectedMedia.originalFilename ||
                    selectedMedia.publicId
                  : form.mediaAssetId
                    ? "An existing media asset is linked."
                    : "No media selected."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsMediaPickerOpen(true)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Choose Media
            </button>
          </div>

          {selectedMedia?.resourceType === "image" && (
            <div className="mt-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedMedia.secureUrl}
                alt={selectedMedia.altText || selectedMedia.displayName}
                className="h-28 w-28 rounded-lg border border-slate-200 object-cover"
              />
            </div>
          )}

          {form.mediaAssetId && (
            <button
              type="button"
              onClick={() => {
                onFieldChange("mediaAssetId", null);
                setSelectedMedia(null);
              }}
              className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove linked media
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : isEditing
                ? "Update Service"
                : "Create Service"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>

      <MediaPicker
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={handleMediaSelect}
        resourceType="image"
        title="Choose Service Image"
      />
    </>
  );
}
