"use client";

import type { Skill } from "../types/skill.types";

interface SkillsTableProps {
  skills: Skill[];
  deletingSkillId: string | null;
  isDeleting: boolean;
  onEdit: (skill: Skill) => void;
  onDelete: (skillId: string, skillName: string) => void;
}

export default function SkillsTable({
  skills,
  deletingSkillId,
  isDeleting,
  onEdit,
  onDelete,
}: SkillsTableProps) {
  if (skills.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-800">
          No skills found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Create your first skill to start managing your skills library.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[760px] divide-y divide-slate-200 text-left">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Skill
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Category
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Level
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Order
            </th>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Status
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 bg-white">
          {skills.map((skill) => (
            <tr key={skill._id} className="hover:bg-slate-50/70">
              <td className="px-4 py-4">
                <p className="font-semibold text-slate-900">{skill.name}</p>
                {skill.description && (
                  <p className="mt-1 max-w-xs truncate text-sm text-slate-500">
                    {skill.description}
                  </p>
                )}
              </td>

              <td className="px-4 py-4 text-sm text-slate-700">
                {skill.category}
              </td>

              <td className="px-4 py-4 text-sm text-slate-700">
                {skill.level || "—"}
              </td>

              <td className="px-4 py-4 text-sm tabular-nums text-slate-700">
                {skill.displayOrder}
              </td>

              <td className="px-4 py-4">
                <span
                  className={
                    skill.status === "published"
                      ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                      : "inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700"
                  }
                >
                  {skill.status === "published" ? "Published" : "Draft"}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(skill)}
                    disabled={isDeleting}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(skill._id, skill.name)}
                    disabled={isDeleting}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingSkillId === skill._id ? "Deleting..." : "Delete"}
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
