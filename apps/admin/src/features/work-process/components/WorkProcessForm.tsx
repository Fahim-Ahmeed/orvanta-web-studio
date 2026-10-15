"use client";

import type { FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import type { WorkProcessInput } from "../types/work-process.types";

interface WorkProcessFormProps {
  form: WorkProcessInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof WorkProcessInput>(
    field: K,
    value: WorkProcessInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function WorkProcessForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: WorkProcessFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id="work-process-title"
          label="Step Title"
          name="title"
          value={form.title}
          maxLength={120}
          onChange={(event) => onFieldChange("title", event.target.value)}
          placeholder="Discovery & Planning"
          required
        />

        <FormField
          id="work-process-order"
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
          id="work-process-status"
          label="Publication Status"
          as="select"
          name="status"
          value={form.status}
          onChange={(event) =>
            onFieldChange(
              "status",
              event.target.value as WorkProcessInput["status"],
            )
          }
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </FormField>
      </div>

      <FormField
        id="work-process-description"
        label="Step Description"
        name="description"
        as="textarea"
        value={form.description}
        maxLength={1000}
        onChange={(event) => onFieldChange("description", event.target.value)}
        placeholder="Describe what happens during this step..."
        required
      />

      <p className="text-sm text-slate-500">
        Steps are displayed in ascending display order. Only published steps
        appear on the public website.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : isEditing ? "Update Step" : "Create Step"}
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
