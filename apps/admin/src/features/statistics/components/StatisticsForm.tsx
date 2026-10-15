"use client";

import type { FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import type { StatisticsInput } from "../types/statistics.types";

interface StatisticsFormProps {
  form: StatisticsInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof StatisticsInput>(
    field: K,
    value: StatisticsInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function StatisticsForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: StatisticsFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id="statistics-label"
          label="Statistic Label"
          name="label"
          value={form.label}
          maxLength={100}
          onChange={(event) => onFieldChange("label", event.target.value)}
          placeholder="Projects Completed"
          required
        />

        <FormField
          id="statistics-value"
          label="Numeric Value"
          name="value"
          type="number"
          min={0}
          step={1}
          value={String(form.value)}
          onChange={(event) =>
            onFieldChange(
              "value",
              event.target.value === "" ? 0 : Number(event.target.value),
            )
          }
          required
        />

        <FormField
          id="statistics-order"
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
          id="statistics-status"
          label="Publication Status"
          as="select"
          name="status"
          value={form.status}
          onChange={(event) =>
            onFieldChange(
              "status",
              event.target.value as StatisticsInput["status"],
            )
          }
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </FormField>
      </div>

      <p className="text-sm text-slate-500">
        Values are stored as non-negative integers. Published entries can be
        displayed on the public website.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving
            ? "Saving..."
            : isEditing
              ? "Update Statistic"
              : "Create Statistic"}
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
