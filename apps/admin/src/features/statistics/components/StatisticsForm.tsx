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

        <div className="grid gap-4 md:grid-cols-2">
          <FormField
            id="statistics-prefix"
            label="Prefix Symbol"
            as="select"
            name="prefix"
            value={form.prefix}
            onChange={(event) =>
              onFieldChange(
                "prefix",
                event.target.value as StatisticsInput["prefix"],
              )
            }
          >
            <option value="">None</option>
            <option value="৳">৳ — Bangladeshi Taka</option>
            <option value="$">$ — Dollar</option>
            <option value="€">€ — Euro</option>
          </FormField>

          <FormField
            id="statistics-suffix"
            label="Suffix Symbol"
            as="select"
            name="suffix"
            value={form.suffix}
            onChange={(event) =>
              onFieldChange(
                "suffix",
                event.target.value as StatisticsInput["suffix"],
              )
            }
          >
            <option value="">None</option>
            <option value="+">+ — Plus</option>
            <option value="%">% — Percentage</option>
            <option value="x">x — Multiplier</option>
          </FormField>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Live Preview
          </p>

          <p className="mt-3 text-3xl font-bold tabular-nums text-indigo-600">
            {form.prefix}
            {Number.isFinite(form.value)
              ? form.value.toLocaleString("en-US")
              : "0"}
            {form.suffix}
          </p>

          <p className="mt-2 text-sm text-slate-600">
            {form.label.trim() || "Statistic Label"}
          </p>
        </div>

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
