"use client";

import type { FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import type { ExperienceInput } from "../types/experience.types";

interface ExperienceFormProps {
  form: ExperienceInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof ExperienceInput>(
    field: K,
    value: ExperienceInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function ExperienceForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: ExperienceFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      event.preventDefault();
      return;
    }

    if (!form.startDate) {
      event.preventDefault();
      return;
    }

    if (form.isCurrent) {
      onFieldChange("endDate", null);
    } else if (!form.endDate || form.endDate < form.startDate) {
      event.preventDefault();
      return;
    }

    onSubmit(event);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id="experience-title"
          label="Job Title"
          name="title"
          value={form.title}
          onChange={(event) => onFieldChange("title", event.target.value)}
          maxLength={150}
          required
        />

        <FormField
          id="experience-organisation"
          label="Organisation"
          name="organisation"
          value={form.organisation}
          onChange={(event) =>
            onFieldChange("organisation", event.target.value)
          }
          maxLength={150}
          required
        />

        <FormField
          id="experience-start-date"
          label="Start Date"
          name="startDate"
          type="date"
          value={form.startDate}
          onChange={(event) => onFieldChange("startDate", event.target.value)}
          required
        />

        {!form.isCurrent && (
          <FormField
            id="experience-end-date"
            label="End Date"
            name="endDate"
            type="date"
            value={form.endDate ?? ""}
            min={form.startDate || undefined}
            onChange={(event) =>
              onFieldChange("endDate", event.target.value || null)
            }
            required
          />
        )}

        <FormField
          id="experience-display-order"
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
          id="experience-status"
          label="Publication Status"
          as="select"
          name="status"
          value={form.status}
          onChange={(event) =>
            onFieldChange(
              "status",
              event.target.value as ExperienceInput["status"],
            )
          }
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </FormField>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.isCurrent}
          onChange={(event) => {
            const checked = event.target.checked;

            onFieldChange("isCurrent", checked);

            if (checked) {
              onFieldChange("endDate", null);
            }
          }}
        />
        Currently working here
      </label>

      <FormField
        id="experience-description"
        label="Description"
        as="textarea"
        name="description"
        value={form.description}
        onChange={(event) => onFieldChange("description", event.target.value)}
        maxLength={5000}
        rows={5}
        placeholder="Describe your responsibilities and achievements"
      />

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update Experience"
              : "Create Experience"}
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
  );
}
