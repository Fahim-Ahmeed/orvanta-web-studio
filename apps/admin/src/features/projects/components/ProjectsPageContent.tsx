"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import ProjectForm from "./ProjectForm";
import ProjectsPageHeader from "./ProjectsPageHeader";
import ProjectsTable from "./ProjectsTable";
import { generateSlug } from "../utils/slug";
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useGetProjectsQuery,
  useUpdateProjectMutation,
} from "../api/projectsApi";

import type { Project, ProjectInput } from "../types/project.types";

const initialForm: ProjectInput = {
  title: "",
  slug: "",
  description: "",
  client: "",
  category: "",
  thumbnailUrl: "",
  projectUrl: "",
  status: "draft",
  displayOrder: 0,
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

export default function ProjectsPageContent() {
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetProjectsQuery(currentPage);

  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();

  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();

  const [deleteProject, { isLoading: isDeleting }] = useDeleteProjectMutation();

  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(
    null,
  );

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProjectInput>(initialForm);

  const projects = data?.projects ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 0;
  const totalProjects = pagination?.total ?? 0;

  const errorMessage = getErrorMessage(error);
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingProjectId(null);
  }

  function updateField<K extends keyof ProjectInput>(
    field: K,
    value: ProjectInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  const handleTitleChange = (value: string) => {
    setForm((current) => {
      const previousGeneratedSlug = generateSlug(current.title);

      const slugWasGenerated =
        !current.slug || current.slug === previousGeneratedSlug;

      const generatedSlug = generateSlug(value);

      return {
        ...current,
        title: value,
        slug: slugWasGenerated ? generatedSlug : current.slug,
      };
    });
  };

  async function handleSaveProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (editingProjectId) {
        await updateProject({
          id: editingProjectId,
          body: form,
        }).unwrap();

        toast.success("Project updated successfully.");
      } else {
        await createProject(form).unwrap();

        toast.success("Project created successfully.");
        setCurrentPage(1);
      }

      resetForm();
      setShowForm(false);
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    }
  }

  function handleEditProject(project: Project) {
    setForm({
      title: project.title,
      slug: project.slug,
      description: project.description,
      client: project.client ?? "",
      category: project.category,
      thumbnailUrl: project.thumbnailUrl ?? "",
      projectUrl: project.projectUrl ?? "",
      status: project.status,
      displayOrder: project.displayOrder,
    });

    setEditingProjectId(project._id);
    setShowForm(true);
  }

  async function handleDeleteProject(projectId: string, projectTitle: string) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${projectTitle}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingProjectId(projectId);

    try {
      await deleteProject(projectId).unwrap();

      if (editingProjectId === projectId) {
        resetForm();
        setShowForm(false);
      }

      toast.success("Project deleted successfully.");

      const remainingProjects = totalProjects - 1;
      const remainingPages = Math.ceil(remainingProjects / 10);

      if (currentPage > Math.max(1, remainingPages)) {
        setCurrentPage(Math.max(1, remainingPages));
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeletingProjectId(null);
    }
  }

  function handlePreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function handleNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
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
      <ProjectsPageHeader
        isFormOpen={showForm}
        onToggleForm={handleToggleForm}
      />

      {showForm && (
        <ProjectForm
          form={form}
          isEditing={Boolean(editingProjectId)}
          isSaving={isSaving}
          onFieldChange={updateField}
          onTitleChange={handleTitleChange}
          onSubmit={handleSaveProject}
          onCancel={handleCancelForm}
        />
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              All Projects
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Projects currently stored in your database.
            </p>
          </div>

          <div className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
            {totalProjects} {totalProjects === 1 ? "Project" : "Projects"}
          </div>
        </div>

        {isLoading && (
          <div
            role="status"
            className="py-12 text-center text-sm text-slate-500"
          >
            Loading projects...
          </div>
        )}

        {isError && !isLoading && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-700">{errorMessage}</p>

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
            <ProjectsTable
              projects={projects}
              deletingProjectId={deletingProjectId}
              isDeleting={isDeleting}
              onEdit={handleEditProject}
              onDelete={handleDeleteProject}
            />

            {totalPages > 0 && (
              <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-500">
                  Page {currentPage} of {totalPages}
                  {" · "}
                  {totalProjects} total projects
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviousPage}
                    disabled={currentPage === 1 || isFetching}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={handleNextPage}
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
