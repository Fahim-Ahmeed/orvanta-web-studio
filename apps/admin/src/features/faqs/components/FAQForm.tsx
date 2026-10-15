"use client";

import type { FormEvent } from "react";

import FormField from "../../../components/form/FormField";
import type { FAQInput } from "../types/faq.types";

interface FAQFormProps {
  form: FAQInput;
  isEditing: boolean;
  isSaving: boolean;
  onFieldChange: <K extends keyof FAQInput>(
    field: K,
    value: FAQInput[K],
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

export default function FAQForm({
  form,
  isEditing,
  isSaving,
  onFieldChange,
  onSubmit,
  onCancel,
}: FAQFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(event);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <FormField
          id="faq-question"
          label="Question"
          name="question"
          value={form.question}
          maxLength={300}
          onChange={(event) => onFieldChange("question", event.target.value)}
          placeholder="How can I contact your team?"
          required
        />

        <FormField
          id="faq-order"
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
          id="faq-status"
          label="Publication Status"
          as="select"
          name="status"
          value={form.status}
          onChange={(event) =>
            onFieldChange("status", event.target.value as FAQInput["status"])
          }
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </FormField>
      </div>

      <FormField
        id="faq-answer"
        label="Answer"
        name="answer"
        as="textarea"
        value={form.answer}
        maxLength={3000}
        onChange={(event) => onFieldChange("answer", event.target.value)}
        placeholder="Write a clear answer..."
        required
      />

      <p className="text-sm text-slate-500">
        Only published FAQs appear on the public website. FAQs are displayed
        according to their display order.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "Saving..." : isEditing ? "Update FAQ" : "Create FAQ"}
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
