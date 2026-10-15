"use client";

import { useState, type FormEvent } from "react";
import FormField from "../../../components/form/FormField";
import MediaPicker from "../../media/components/shared/MediaPicker";
import { useGetMediaByIdQuery } from "../../media/api/mediaApi";
import type { MediaItem } from "../../media/types/media.types";
import type { TestimonialInput } from "../types/testimonial.types";

interface TestimonialFormProps {
  form: TestimonialInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof TestimonialInput>(
    field: K,
    value: TestimonialInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function TestimonialForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: TestimonialFormProps) {
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const {
    data: linkedMediaData,
    isLoading: isLinkedMediaLoading,
    isError: isLinkedMediaError,
  } = useGetMediaByIdQuery(form.mediaAssetId ?? "", {
    skip: !form.mediaAssetId,
  });

  const mediaToDisplay =
    selectedMedia?._id === form.mediaAssetId
      ? selectedMedia
      : linkedMediaData?.media?._id === form.mediaAssetId
        ? linkedMediaData.media
        : null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  function handleMediaSelect(media: MediaItem) {
    setSelectedMedia(media);
    onFieldChange("mediaAssetId", media._id);
  }

  function handleRemoveMedia() {
    onFieldChange("mediaAssetId", null);
    setSelectedMedia(null);
  }

  const mediaName = mediaToDisplay
    ? mediaToDisplay.displayName ||
      mediaToDisplay.originalFilename ||
      mediaToDisplay.publicId
    : null;

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="testimonial-reviewer-name"
            label="Reviewer Name"
            name="reviewerName"
            value={form.reviewerName}
            maxLength={150}
            onChange={(event) =>
              onFieldChange("reviewerName", event.target.value)
            }
            required
          />

          <FormField
            id="testimonial-role-company"
            label="Role / Company"
            name="roleCompany"
            value={form.roleCompany}
            maxLength={150}
            onChange={(event) =>
              onFieldChange("roleCompany", event.target.value)
            }
          />

          <FormField
            id="testimonial-rating"
            label="Rating"
            as="select"
            name="rating"
            value={form.rating === null ? "" : String(form.rating)}
            onChange={(event) =>
              onFieldChange(
                "rating",
                event.target.value === "" ? null : Number(event.target.value),
              )
            }
          >
            <option value="">No rating</option>
            <option value="1">1 star</option>
            <option value="2">2 stars</option>
            <option value="3">3 stars</option>
            <option value="4">4 stars</option>
            <option value="5">5 stars</option>
          </FormField>

          <FormField
            id="testimonial-display-order"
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
            id="testimonial-status"
            label="Publication Status"
            as="select"
            name="status"
            value={form.status}
            onChange={(event) =>
              onFieldChange(
                "status",
                event.target.value as TestimonialInput["status"],
              )
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </FormField>
        </div>

        <FormField
          id="testimonial-content"
          label="Testimonial"
          as="textarea"
          name="content"
          value={form.content}
          maxLength={3000}
          rows={6}
          onChange={(event) => onFieldChange("content", event.target.value)}
          required
        />

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-slate-900">
                Reviewer Image
              </h3>

              <p className="mt-1 break-words text-sm text-slate-500">
                {isLinkedMediaLoading
                  ? "Loading linked image..."
                  : isLinkedMediaError && form.mediaAssetId && !selectedMedia
                    ? "Could not load linked image details."
                    : (mediaName ??
                      (form.mediaAssetId
                        ? "Linked image details unavailable."
                        : "No image selected."))}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsMediaPickerOpen(true)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Choose Image
            </button>
          </div>

          {mediaToDisplay?.resourceType === "image" && (
            <div className="mt-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaToDisplay.secureUrl}
                alt={
                  mediaToDisplay.altText ||
                  mediaToDisplay.displayName ||
                  mediaToDisplay.originalFilename ||
                  "Reviewer image"
                }
                className="h-24 w-24 rounded-full border border-slate-200 object-cover"
              />
            </div>
          )}

          {form.mediaAssetId && (
            <button
              type="button"
              onClick={handleRemoveMedia}
              className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove linked image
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
                ? "Update Testimonial"
                : "Create Testimonial"}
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
        title="Choose Reviewer Image"
      />
    </>
  );
}
