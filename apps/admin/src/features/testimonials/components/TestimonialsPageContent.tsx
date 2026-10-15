"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import TestimonialForm from "./TestimonialForm";
import TestimonialsTable from "./TestimonialsTable";
import {
  useCreateTestimonialMutation,
  useDeleteTestimonialMutation,
  useGetTestimonialsQuery,
  useUpdateTestimonialMutation,
} from "../api/testimonialApi";
import type {
  Testimonial,
  TestimonialInput,
} from "../types/testimonial.types";

const initialForm: TestimonialInput = {
  reviewerName: "",
  roleCompany: "",
  content: "",
  mediaAssetId: null,
  rating: null,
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

function toInput(testimonial: Testimonial): TestimonialInput {
  return {
    reviewerName: testimonial.reviewerName,
    roleCompany: testimonial.roleCompany ?? "",
    content: testimonial.content,
    mediaAssetId: testimonial.mediaAssetId ?? null,
    rating: testimonial.rating ?? null,
    displayOrder: testimonial.displayOrder,
    status: testimonial.status,
  };
}

export default function TestimonialsPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [deletingTestimonialId, setDeletingTestimonialId] = useState<string | null>(null);
  const [form, setForm] = useState<TestimonialInput>(initialForm);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetTestimonialsQuery(currentPage);

  const [createTestimonial, { isLoading: isCreating }] =
    useCreateTestimonialMutation();

  const [updateTestimonial, { isLoading: isUpdating }] =
    useUpdateTestimonialMutation();

  const [deleteTestimonial, { isLoading: isDeleting }] =
    useDeleteTestimonialMutation();

  const testimonials = data?.data ?? [];
  const pagination = data?.pagination;
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingTestimonialId(null);
    setShowForm(false);
  }

  function handleFieldChange<K extends keyof TestimonialInput>(
    field: K,
    value: TestimonialInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCreate() {
    setForm(initialForm);
    setEditingTestimonialId(null);
    setShowForm(true);
  }

  function handleEdit(testimonial: Testimonial) {
    setForm(toInput(testimonial));
    setEditingTestimonialId(testimonial._id);
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const reviewerName = form.reviewerName.trim();
    const roleCompany = form.roleCompany.trim();
    const content = form.content.trim();

    if (!reviewerName || !content) {
      toast.error("Reviewer name and testimonial are required.");
      return;
    }

    if (reviewerName.length > 150 || roleCompany.length > 150) {
      toast.error("Reviewer name and role/company must not exceed 150 characters.");
      return;
    }

    if (content.length > 3000) {
      toast.error("Testimonial must not exceed 3000 characters.");
      return;
    }

    if (
      form.rating !== null &&
      (!Number.isInteger(form.rating) || form.rating < 1 || form.rating > 5)
    ) {
      toast.error("Rating must be between 1 and 5.");
      return;
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: TestimonialInput = {
      ...form,
      reviewerName,
      roleCompany,
      content,
    };

    try {
      if (editingTestimonialId) {
        await updateTestimonial({
          id: editingTestimonialId,
          body: payload,
        }).unwrap();

        toast.success("Testimonial updated successfully.");
      } else {
        await createTestimonial(payload).unwrap();

        toast.success("Testimonial created successfully.");
      }

      resetForm();
      refetch();
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  }

  async function handleDelete(testimonial: Testimonial) {
    const confirmed = window.confirm(
      `Delete the testimonial from "${testimonial.reviewerName}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingTestimonialId(testimonial._id);

    try {
      await deleteTestimonial(testimonial._id).unwrap();

      toast.success("Testimonial deleted successfully.");

      if (testimonials.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        refetch();
      }
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setDeletingTestimonialId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Testimonials & Reviews
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage client feedback, reviewer details, ratings, images, and publication status.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Testimonial
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingTestimonialId ? "Edit Testimonial" : "Create Testimonial"}
          </h2>

          <TestimonialForm
            form={form}
            isEditing={Boolean(editingTestimonialId)}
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
            Testimonial Records
          </h2>

          {isFetching && !isLoading && (
            <span className="text-xs text-slate-500">Refreshing...</span>
          )}
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading testimonials...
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
          <TestimonialsTable
            testimonials={testimonials}
            deletingTestimonialId={deletingTestimonialId}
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
                disabled={
                  currentPage >= (pagination.totalPages || 1) || isFetching
                }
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
