"use client";

import type { ClientPartner } from "../types/client-partner.types";

interface ClientPartnersTableProps {
  records: ClientPartner[];
  deletingId: string | null;
  isDeleting: boolean;
  onEdit: (record: ClientPartner) => void;
  onDelete: (record: ClientPartner) => void;
}

export default function ClientPartnersTable({
  records,
  deletingId,
  isDeleting,
  onEdit,
  onDelete,
}: ClientPartnersTableProps) {
  if (records.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No clients or partners yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Create a record to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Website</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {records.map((record) => (
            <tr key={record._id}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {record.logoMedia?.secureUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={record.logoMedia.secureUrl}
                        alt={record.logoMedia.altText || `${record.name} logo`}
                        className="h-full w-full object-contain p-1"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-xs text-slate-400">No logo</span>
                    )}
                  </div>

                  <div>
                    <p className="font-medium text-slate-900">{record.name}</p>
                    <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                      {record.description || "No description"}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-4">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium capitalize text-indigo-700">
                  {record.type}
                </span>
              </td>

              <td className="px-4 py-4">
                {record.websiteUrl ? (
                  <a
                    href={record.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="max-w-[180px] truncate text-indigo-600 hover:underline"
                  >
                    {record.websiteUrl}
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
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
