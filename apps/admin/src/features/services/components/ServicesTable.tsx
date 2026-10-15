"use client";

import type { Service } from "../types/service.types";

interface ServicesTableProps {
  services: Service[];
  deletingServiceId: string | null;
  isDeleting: boolean;
  onEdit: (service: Service) => void;
  onDelete: (service: Service) => void;
}

const iconOptions: Record<string, string> = {
  code: "💻",
  palette: "🎨",
  search: "🔍",
  megaphone: "📣",
  cloud: "☁️",
  "shield-check": "🛡️",
  smartphone: "📱",
  database: "🗄️",
  "shopping-cart": "🛒",
};

export default function ServicesTable({
  services,
  deletingServiceId,
  isDeleting,
  onEdit,
  onDelete,
}: ServicesTableProps) {
  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No services yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Create a service to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Service</th>
            <th className="px-4 py-3">Slug</th>
            <th className="px-4 py-3">Media</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {services.map((service) => (
            <tr key={service._id}>
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-2xl"
                    aria-label={
                      service.icon
                        ? `Icon: ${service.icon}`
                        : "No icon selected"
                    }
                    title={service.icon || "No icon selected"}
                  >
                    {iconOptions[service.icon] ?? "◇"}
                  </div>

                  <div>
                    <p className="font-medium text-slate-900">
                      {service.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {service.icon || "No icon selected"}
                    </p>
                  </div>
                </div>
              </td>

              <td className="px-4 py-4 text-slate-600">
                <code>{service.slug}</code>
              </td>

              <td className="px-4 py-4 text-slate-600">
                {service.mediaAssetId ? "Linked" : "None"}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {service.displayOrder}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    service.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {service.status === "published" ? "Published" : "Draft"}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(service)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(service)}
                    disabled={isDeleting && deletingServiceId === service._id}
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isDeleting && deletingServiceId === service._id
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
