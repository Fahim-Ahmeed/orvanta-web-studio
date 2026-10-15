"use client";

import type { Testimonial } from "../types/testimonial.types";

interface TestimonialsTableProps {
  testimonials: Testimonial[];
  deletingTestimonialId: string | null;
  isDeleting: boolean;
  onEdit: (testimonial: Testimonial) => void;
  onDelete: (testimonial: Testimonial) => void;
}

export default function TestimonialsTable({
  testimonials,
  deletingTestimonialId,
  isDeleting,
  onEdit,
  onDelete,
}: TestimonialsTableProps) {
  if (testimonials.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          No testimonials yet
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Add a testimonial to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Reviewer</th>
            <th className="px-4 py-3">Testimonial</th>
            <th className="px-4 py-3">Rating</th>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {testimonials.map((testimonial) => (
            <tr key={testimonial._id}>
              <td className="px-4 py-4">
                <p className="font-medium text-slate-900">
                  {testimonial.reviewerName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {testimonial.roleCompany || "No role/company"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {testimonial.mediaAssetId ? "Image linked" : "No image"}
                </p>
              </td>

              <td className="max-w-sm px-4 py-4 text-slate-600">
                <p className="line-clamp-3 whitespace-pre-wrap">
                  {testimonial.content}
                </p>
              </td>

              <td className="px-4 py-4 text-slate-600">
                {testimonial.rating === null
                  ? "Not rated"
                  : `${testimonial.rating}/5`}
              </td>

              <td className="px-4 py-4 text-slate-600">
                {testimonial.displayOrder}
              </td>

              <td className="px-4 py-4">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                    testimonial.status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {testimonial.status === "published" ? "Published" : "Draft"}
                </span>
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(testimonial)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(testimonial)}
                    disabled={
                      isDeleting &&
                      deletingTestimonialId === testimonial._id
                    }
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isDeleting &&
                    deletingTestimonialId === testimonial._id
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
