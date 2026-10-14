"use client";

interface ProjectsPageHeaderProps {
  isFormOpen: boolean;
  onToggleForm: () => void;
}

export default function ProjectsPageHeader({
  isFormOpen,
  onToggleForm,
}: ProjectsPageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Projects
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your portfolio projects, details, and publication status.
        </p>
      </div>

      <button
        type="button"
        onClick={onToggleForm}
        className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
      >
        {isFormOpen ? "Close Form" : "Add New Project"}
      </button>
    </div>
  );
}
