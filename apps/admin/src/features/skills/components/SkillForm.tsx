"use client";

import type { FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import type { SkillInput } from "../types/skill.types";

interface SkillFormProps {
  form: SkillInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof SkillInput>(
    field: K,
    value: SkillInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function SkillForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: SkillFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      event.preventDefault();
      return;
    }

    onSubmit(event);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {isEditing ? "Edit Skill" : "Create a New Skill"}
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Fields marked with * are required.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField
            id="skill-name"
            name="name"
            label="Skill Name *"
            value={form.name}
            onChange={(event) => onFieldChange("name", event.target.value)}
            minLength={1}
            maxLength={100}
            required
            placeholder="e.g. TypeScript"
          />

          <FormField
            id="skill-category"
            name="category"
            label="Category *"
            value={form.category}
            onChange={(event) => onFieldChange("category", event.target.value)}
            minLength={1}
            maxLength={100}
            required
            placeholder="e.g. Frontend Development"
          />

          <FormField
            id="skill-level"
            name="level"
            label="Level"
            value={form.level}
            onChange={(event) => onFieldChange("level", event.target.value)}
            maxLength={50}
            placeholder="e.g. Advanced"
          />

          <FormField
            id="skill-order"
            name="displayOrder"
            label="Display Order"
            type="number"
            min={0}
            max={Number.MAX_SAFE_INTEGER}
            step={1}
            value={form.displayOrder}
            onChange={(event) =>
              onFieldChange(
                "displayOrder",
                event.target.value === "" ? 0 : Number(event.target.value),
              )
            }
            required
          />

          <FormField
            as="select"
            id="skill-status"
            name="status"
            label="Status"
            value={form.status}
            onChange={(event) =>
              onFieldChange(
                "status",
                event.target.value as SkillInput["status"],
              )
            }
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </FormField>
        </div>

        <FormField
          as="textarea"
          id="skill-description"
          name="description"
          label="Description"
          value={form.description}
          onChange={(event) => onFieldChange("description", event.target.value)}
          maxLength={1000}
          rows={4}
          placeholder="Describe this skill (optional)"
        />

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
                : "Create Skill"}
          </button>
        </div>
      </form>
    </section>
  );
}
