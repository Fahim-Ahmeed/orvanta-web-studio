"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import SkillForm from "./SkillForm";
import SkillsTable from "./SkillsTable";

import {
  useCreateSkillMutation,
  useDeleteSkillMutation,
  useGetSkillsQuery,
  useUpdateSkillMutation,
} from "../api/skillsApi";

import type { Skill, SkillInput } from "../types/skill.types";

const PAGE_SIZE = 10;

const initialForm: SkillInput = {
  name: "",
  category: "",
  description: "",
  level: "",
  displayOrder: 0,
  status: "draft",
};

function getErrorMessage(error: unknown): string {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return "Something went wrong. Please try again.";
  }

  const data = error.data;

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return "Something went wrong. Please try again.";
}

export default function SkillsPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);
  const [deletingSkillId, setDeletingSkillId] = useState<string | null>(null);
  const [form, setForm] = useState<SkillInput>(initialForm);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetSkillsQuery(currentPage);

  const [createSkill, { isLoading: isCreating }] = useCreateSkillMutation();
  const [updateSkill, { isLoading: isUpdating }] = useUpdateSkillMutation();
  const [deleteSkill, { isLoading: isDeleting }] = useDeleteSkillMutation();

  const skills = data?.skills ?? [];
  const pagination = data?.pagination;
  const totalSkills = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 0;
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingSkillId(null);
  }

  function updateField<K extends keyof SkillInput>(
    field: K,
    value: SkillInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleEditSkill(skill: Skill) {
    setForm({
      name: skill.name,
      category: skill.category,
      description: skill.description ?? "",
      level: skill.level ?? "",
      displayOrder: skill.displayOrder,
      status: skill.status,
    });

    setEditingSkillId(skill._id);
    setShowForm(true);
  }

  async function handleSaveSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    try {
      if (editingSkillId) {
        await updateSkill({
          id: editingSkillId,
          body: form,
        }).unwrap();

        toast.success("Skill updated successfully.");
      } else {
        await createSkill(form).unwrap();

        toast.success("Skill created successfully.");
        setCurrentPage(1);
      }

      resetForm();
      setShowForm(false);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleDeleteSkill(skillId: string, skillName: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${skillName}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingSkillId(skillId);

    try {
      await deleteSkill(skillId).unwrap();

      if (editingSkillId === skillId) {
        resetForm();
        setShowForm(false);
      }

      toast.success("Skill deleted successfully.");

      const remainingSkills = totalSkills - 1;
      const remainingPages = Math.ceil(remainingSkills / PAGE_SIZE);

      if (currentPage > Math.max(1, remainingPages)) {
        setCurrentPage(Math.max(1, remainingPages));
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeletingSkillId(null);
    }
  }

  function handleToggleForm() {
    if (showForm) {
      resetForm();
      setShowForm(false);
      return;
    }

    setShowForm(true);
  }

  function handleCancelForm() {
    resetForm();
    setShowForm(false);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Skills
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage skill names, categories, proficiency levels and publication
            status.
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleForm}
          className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          {showForm ? "Close Form" : "+ Add Skill"}
        </button>
      </header>

      {showForm && (
        <SkillForm
          form={form}
          isEditing={Boolean(editingSkillId)}
          isSaving={isSaving}
          onFieldChange={updateField}
          onSubmit={handleSaveSkill}
          onCancel={handleCancelForm}
        />
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">All Skills</h2>
            <p className="mt-1 text-sm text-slate-500">
              Skills currently stored in your database.
            </p>
          </div>

          <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
            {totalSkills} {totalSkills === 1 ? "Skill" : "Skills"}
          </span>
        </div>

        {isLoading && (
          <div
            role="status"
            className="py-12 text-center text-sm text-slate-500"
          >
            Loading skills...
          </div>
        )}

        {isError && !isLoading && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        )}

        {!isLoading && !isError && (
          <div className="mt-6">
            {isFetching && (
              <p role="status" className="mb-3 text-xs text-slate-500">
                Refreshing skills...
              </p>
            )}

            <SkillsTable
              skills={skills}
              deletingSkillId={deletingSkillId}
              isDeleting={isDeleting}
              onEdit={handleEditSkill}
              onDelete={handleDeleteSkill}
            />

            {totalPages > 0 && (
              <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Page {currentPage} of {totalPages}
                  {" · "}
                  {totalSkills} total skills
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.max(1, page - 1))
                    }
                    disabled={currentPage === 1 || isFetching}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((page) => Math.min(totalPages, page + 1))
                    }
                    disabled={currentPage >= totalPages || isFetching}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
