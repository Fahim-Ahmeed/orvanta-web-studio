"use client";

import { useState, type FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import MediaPicker from "../../media/components/shared/MediaPicker";
import type { MediaItem } from "../../media/types/media.types";
import type {
  ClientPartner,
  ClientPartnerInput,
} from "../types/client-partner.types";

interface ClientPartnerFormProps {
  editingRecord: ClientPartner | null;
  form: ClientPartnerInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof ClientPartnerInput>(
    field: K,
    value: ClientPartnerInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

interface LogoPreview {
  assetId: string;
  secureUrl: string;
  displayName: string;
  altText: string;
}

export default function ClientPartnerForm({
  form,
  isEditing,
  editingRecord,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: ClientPartnerFormProps) {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const existingLogo = editingRecord?.logoMedia;

  const logoPreview: LogoPreview | null = !form.logoAssetId
    ? null
    : selectedMedia?.assetId === form.logoAssetId
      ? {
          assetId: selectedMedia.assetId,
          secureUrl: selectedMedia.secureUrl,
          displayName: selectedMedia.displayName,
          altText: selectedMedia.altText,
        }
      : existingLogo?.assetId === form.logoAssetId
        ? {
            assetId: existingLogo.assetId,
            secureUrl: existingLogo.secureUrl,
            displayName: existingLogo.displayName,
            altText: existingLogo.altText,
          }
        : null;

  function handleMediaSelect(media: MediaItem) {
    setSelectedMedia(media);
    onFieldChange("logoAssetId", media.assetId);
    setIsMediaPickerOpen(false);
  }

  function handleRemoveLogo() {
    onFieldChange("logoAssetId", "");
    setSelectedMedia(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="client-partner-name"
            label="Name"
            name="name"
            value={form.name}
            maxLength={150}
            onChange={(event) => onFieldChange("name", event.target.value)}
            required
          />

          <FormField
            id="client-partner-type"
            label="Record Type"
            as="select"
            name="type"
            value={form.type}
            onChange={(event) =>
              onFieldChange(
                "type",
                event.target.value as ClientPartnerInput["type"],
              )
            }
          >
            <option value="client">Client</option>
            <option value="partner">Partner</option>
          </FormField>

          <FormField
            id="client-partner-website"
            label="Website URL"
            name="websiteUrl"
            type="url"
            value={form.websiteUrl}
            maxLength={2048}
            onChange={(event) =>
              onFieldChange("websiteUrl", event.target.value)
            }
            placeholder="https://example.com"
          />

          <FormField
            id="client-partner-order"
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
            id="client-partner-status"
            label="Publication Status"
            as="select"
            name="status"
            value={form.status}
            onChange={(event) =>
              onFieldChange(
                "status",
                event.target.value as ClientPartnerInput["status"],
              )
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </FormField>
        </div>

        <FormField
          id="client-partner-description"
          label="Description"
          as="textarea"
          name="description"
          value={form.description}
          maxLength={1000}
          rows={4}
          onChange={(event) => onFieldChange("description", event.target.value)}
        />

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Logo</h3>
              <p className="mt-1 text-sm text-slate-500">
                {logoPreview
                  ? logoPreview.displayName || "Selected logo"
                  : form.logoAssetId
                    ? "A logo is linked, but its preview is unavailable."
                    : "No logo selected."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsMediaPickerOpen(true)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Choose Logo
            </button>
          </div>

          {logoPreview?.secureUrl && (
            <div className="mt-4 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoPreview.secureUrl}
                alt={
                  logoPreview.altText ||
                  logoPreview.displayName ||
                  "Client or partner logo"
                }
                className="h-20 w-20 rounded-lg border border-slate-200 object-contain p-2"
              />
            </div>
          )}

          {form.logoAssetId && (
            <button
              type="button"
              onClick={handleRemoveLogo}
              className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove linked logo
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
                ? "Update Record"
                : "Create Record"}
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
        title="Choose Client/Partner Logo"
      />
    </>
  );
}
