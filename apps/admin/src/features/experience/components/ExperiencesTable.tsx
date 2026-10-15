"use client";

import type { Experience } from "../types/experience.types";

interface ExperiencesTableProps {
  experiences: Experience[];
  deletingExperienceId: string | null;
  isDeleting: boolean;
  onEdit: (experience: Experience) => void;
  onDelete: (experience: Experience) => void;
}

function formatDate(value: string | null): string {
  if (!value) return "Present";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function ExperiencesTable({
  experiences,
  deletingExperienceId,
  isDeleting,
  onEdit,
  onDelete,
}: ExperiencesTableProps) {
  if (experiences.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No experience records yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Add an experience record to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Experience</th>
            <th className="px-4 py-3">Period</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {experiences.map((experience) => (
            <tr key={experience._id}>
              <td className="px-4 py-4">
                <p className="font-medium text-slate-900">{experience.title}</p>
                <p className="mt-1 text-slate-500">{experience.organisation}</p>
              </td>

              <td className="px-4 py-4 text-slate-600">
                {formatDate(experience.startDate)} –{" "}
                {experience.isCurrent
                  ? "Present"
                  : formatDate(experience.endDate)}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {experience.displayOrder}
              </td>

              <td className="px-4 py-4">
                <div className="flex flex-col items-start gap-1">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      experience.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {experience.status === "published" ? "Published" : "Draft"}
                  </span>

                  {experience.isCurrent && (
                    <span className="text-xs text-slate-500">Current</span>
                  )}
                </div>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(experience)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(experience)}
                    disabled={
                      isDeleting && deletingExperienceId === experience._id
                    }
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isDeleting && deletingExperienceId === experience._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
