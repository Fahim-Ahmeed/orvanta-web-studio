"use client";

import { useState, type FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import MediaPicker from "../../media/components/shared/MediaPicker";
import type { ProjectInput } from "../types/project.types";

interface ProjectFormProps {
  form: ProjectInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof ProjectInput>(
    field: K,
    value: ProjectInput[K],
  ) => void;
  onTitleChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

function validateOptionalUrl(value: string, label: string): string {
  const urlValue = value.trim();

  if (!urlValue) {
    return "";
  }

  if (urlValue.length > 2048) {
    return `${label} cannot exceed 2048 characters.`;
  }

  try {
    const url = new URL(urlValue);

    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      !url.hostname
    ) {
      return `${label} must be a valid HTTP or HTTPS URL.`;
    }
  } catch {
    return `${label} must be a valid HTTP or HTTPS URL.`;
  }

  return "";
}

export default function ProjectForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onTitleChange,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const [validationError, setValidationError] = useState("");
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    const thumbnailError = validateOptionalUrl(
      form.thumbnailUrl ?? "",
      "Thumbnail URL",
    );

    const projectUrlError = validateOptionalUrl(
      form.projectUrl ?? "",
      "Project URL",
    );

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      event.preventDefault();
      setValidationError("Display order must be a non-negative safe integer.");
      return;
    }

    const message = thumbnailError || projectUrlError;

    if (message) {
      event.preventDefault();
      setValidationError(message);
      return;
    }

    setValidationError("");
    onSubmit(event);
  }

  function handleFieldChange<K extends keyof ProjectInput>(
    field: K,
    value: ProjectInput[K],
  ) {
    setValidationError("");
    onFieldChange(field, value);
  }

  function handleTitleInputChange(value: string) {
    setValidationError("");
    onTitleChange(value);
  }

  return (
    <>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          {isEditing ? "Edit Project" : "Create a New Project"}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Fields marked with * are required.
        </p>

        <form onSubmit={handleFormSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <FormField
              id="project-title"
              name="title"
              label="Project Title *"
              value={form.title}
              onChange={(event) => handleTitleInputChange(event.target.value)}
              minLength={2}
              maxLength={150}
              required
              placeholder="e.g. Orvanta Website"
            />

            <FormField
              id="project-slug"
              name="slug"
              label="Slug *"
              value={form.slug}
              onChange={(event) =>
                handleFieldChange("slug", event.target.value.toLowerCase())
              }
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              maxLength={180}
              required
              placeholder="orvanta-website"
              hint="Lowercase letters, numbers and single hyphens only."
            />

            <FormField
              id="project-category"
              name="category"
              label="Category *"
              value={form.category}
              onChange={(event) =>
                handleFieldChange("category", event.target.value)
              }
              maxLength={100}
              required
              placeholder="e.g. Web Development"
            />

            <FormField
              id="project-client"
              name="client"
              label="Client"
              value={form.client}
              onChange={(event) =>
                handleFieldChange("client", event.target.value)
              }
              maxLength={150}
              placeholder="Client name (optional)"
            />

            <div className="space-y-3">
              <FormField
                id="project-thumbnail"
                name="thumbnailUrl"
                label="Thumbnail URL"
                type="url"
                maxLength={2048}
                value={form.thumbnailUrl ?? ""}
                onChange={(event) =>
                  handleFieldChange("thumbnailUrl", event.target.value)
                }
                placeholder="https://example.com/image.jpg"
              />

              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(true)}
                disabled={isSaving}
                className="inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Choose from Media Library
              </button>

              {form.thumbnailUrl?.trim() && (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="mb-2 text-xs font-medium text-slate-500">
                    Thumbnail preview
                  </p>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={form.thumbnailUrl}
                    alt="Project thumbnail preview"
                    className="max-h-48 w-full rounded-lg object-contain"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => handleFieldChange("thumbnailUrl", "")}
                    disabled={isSaving}
                    className="mt-3 inline-flex items-center justify-center rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Remove Thumbnail
                  </button>
                </div>
              )}
            </div>

            <FormField
              id="project-url"
              name="projectUrl"
              label="Project URL"
              type="url"
              maxLength={2048}
              value={form.projectUrl}
              onChange={(event) =>
                handleFieldChange("projectUrl", event.target.value)
              }
              placeholder="https://example.com"
            />

            <FormField
              as="select"
              id="project-status"
              name="status"
              label="Status"
              value={form.status}
              onChange={(event) =>
                handleFieldChange(
                  "status",
                  event.target.value as ProjectInput["status"],
                )
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </FormField>

            <FormField
              id="project-order"
              name="displayOrder"
              label="Display Order"
              type="number"
              min={0}
              max={Number.MAX_SAFE_INTEGER}
              step={1}
              value={form.displayOrder}
              onChange={(event) =>
                handleFieldChange("displayOrder", Number(event.target.value))
              }
              required
            />
          </div>

          <FormField
            as="textarea"
            id="project-description"
            name="description"
            label="Description *"
            value={form.description}
            onChange={(event) =>
              handleFieldChange("description", event.target.value)
            }
            maxLength={5000}
            rows={5}
            required
            placeholder="Describe the project..."
          />

          {validationError && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {validationError}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={onCancel}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Project"}
            </button>
          </div>
        </form>
      </div>

      <MediaPicker
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onSelect={(media) => {
          handleFieldChange("thumbnailUrl", media.secureUrl);
        }}
        resourceType="image"
        title="Choose Project Thumbnail"
      />
    </>
  );
}
