"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import ExperienceForm from "./ExperienceForm";
import ExperiencesTable from "./ExperiencesTable";
import {
  useCreateExperienceMutation,
  useDeleteExperienceMutation,
  useGetExperiencesQuery,
  useUpdateExperienceMutation,
} from "../api/experienceApi";
import type { Experience, ExperienceInput } from "../types/experience.types";

const initialForm: ExperienceInput = {
  title: "",
  organisation: "",
  description: "",
  startDate: "",
  endDate: null,
  isCurrent: false,
  displayOrder: 0,
  status: "draft",
};

function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
    ) {
      return data.message;
    }
  }

  return "Something went wrong. Please try again.";
}

function toInput(experience: Experience): ExperienceInput {
  return {
    title: experience.title,
    organisation: experience.organisation,
    description: experience.description ?? "",
    startDate: experience.startDate ? experience.startDate.slice(0, 10) : "",
    endDate: experience.endDate ? experience.endDate.slice(0, 10) : null,
    isCurrent: experience.isCurrent,
    displayOrder: experience.displayOrder,
    status: experience.status,
  };
}

export default function ExperiencesPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(
    null,
  );
  const [deletingExperienceId, setDeletingExperienceId] = useState<
    string | null
  >(null);
  const [form, setForm] = useState<ExperienceInput>(initialForm);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetExperiencesQuery(currentPage);

  const [createExperience, { isLoading: isCreating }] =
    useCreateExperienceMutation();

  const [updateExperience, { isLoading: isUpdating }] =
    useUpdateExperienceMutation();

  const [deleteExperience, { isLoading: isDeleting }] =
    useDeleteExperienceMutation();

  const experiences = data?.experiences ?? [];
  const pagination = data?.pagination;
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingExperienceId(null);
    setShowForm(false);
  }

  function handleFieldChange<K extends keyof ExperienceInput>(
    field: K,
    value: ExperienceInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCreate() {
    setForm(initialForm);
    setEditingExperienceId(null);
    setShowForm(true);
  }

  function handleEdit(experience: Experience) {
    setForm(toInput(experience));
    setEditingExperienceId(experience._id);
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.organisation.trim() || !form.startDate) {
      toast.error("Please complete all required fields.");
      return;
    }

    if (
      form.isCurrent
        ? form.endDate !== null
        : !form.endDate || form.endDate < form.startDate
    ) {
      toast.error(
        form.isCurrent
          ? "Current experience cannot have an end date."
          : "Enter a valid end date that is not before the start date.",
      );
      return;
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: ExperienceInput = {
      ...form,
      title: form.title.trim(),
      organisation: form.organisation.trim(),
      description: form.description.trim(),
      endDate: form.isCurrent ? null : form.endDate,
    };

    try {
      if (editingExperienceId) {
        await updateExperience({
          id: editingExperienceId,
          body: payload,
        }).unwrap();

        toast.success("Experience updated successfully.");
      } else {
        await createExperience(payload).unwrap();

        toast.success("Experience created successfully.");
      }

      resetForm();
      refetch();
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  }

  async function handleDelete(experience: Experience) {
    const confirmed = window.confirm(
      `Delete "${experience.title}" at ${experience.organisation}? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingExperienceId(experience._id);

    try {
      await deleteExperience(experience._id).unwrap();

      toast.success("Experience deleted successfully.");

      if (experiences.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        refetch();
      }
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setDeletingExperienceId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Experience</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage professional experience and employment history.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Experience
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingExperienceId ? "Edit Experience" : "Create Experience"}
          </h2>

          <ExperienceForm
            form={form}
            isEditing={Boolean(editingExperienceId)}
            isSaving={isSaving}
            onFieldChange={handleFieldChange}
            onSubmit={handleSubmit}
            onCancel={resetForm}
          />
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Experience Records
          </h2>

          {isFetching && !isLoading && (
            <span className="text-xs text-slate-500">Refreshing...</span>
          )}
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading experiences...
          </p>
        ) : isError ? (
          <div className="py-10 text-center">
            <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm"
            >
              Try Again
            </button>
          </div>
        ) : (
          <ExperiencesTable
            experiences={experiences}
            deletingExperienceId={deletingExperienceId}
            isDeleting={isDeleting}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}

        {!isLoading && !isError && pagination && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
              {" · "}
              {pagination.total} total records
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1 || isFetching}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={currentPage >= pagination.totalPages || isFetching}
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(pagination.totalPages, page + 1),
                  )
                }
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
