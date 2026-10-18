"use client";

import type { Statistics } from "../types/statistics.types";

interface StatisticsTableProps {
  records: Statistics[];
  deletingId: string | null;
  isDeleting: boolean;
  onEdit: (record: Statistics) => void;
  onDelete: (record: Statistics) => void;
}

export default function StatisticsTable({
  records,
  deletingId,
  isDeleting,
  onEdit,
  onDelete,
}: StatisticsTableProps) {
  if (records.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No statistics yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Create a statistic to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Label</th>
            <th className="px-4 py-3">Value</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {records.map((record) => (
            <tr key={record._id}>
              <td className="px-4 py-4 font-medium text-slate-900">
                {record.label}
              </td>

              <td className="px-4 py-4 font-semibold tabular-nums text-slate-700">
                {record.prefix ?? ""}
                {new Intl.NumberFormat("en-US").format(record.value)}
                {record.suffix ?? ""}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {record.displayOrder}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    record.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {record.status === "published" ? "Published" : "Draft"}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(record)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(record)}
                    disabled={isDeleting && deletingId === record._id}
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isDeleting && deletingId === record._id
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
