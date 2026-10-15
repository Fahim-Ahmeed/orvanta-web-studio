"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import FAQForm from "./FAQForm";
import FAQTable from "./FAQTable";

import {
  useCreateFAQMutation,
  useDeleteFAQMutation,
  useGetFAQsQuery,
  useUpdateFAQMutation,
} from "../api/faqApi";

import type { FAQ, FAQInput } from "../types/faq.types";

const initialForm: FAQInput = {
  question: "",
  answer: "",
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

export default function FAQPageContent() {
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<FAQInput>(initialForm);
  const [editingRecord, setEditingRecord] = useState<FAQ | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useGetFAQsQuery(page);

  const [createFAQ, createState] = useCreateFAQMutation();
  const [updateFAQ, updateState] = useUpdateFAQMutation();
  const [deleteFAQ, deleteState] = useDeleteFAQMutation();

  const isSaving = createState.isLoading || updateState.isLoading;

  function resetForm() {
    setForm(initialForm);
    setEditingRecord(null);
  }

  function handleFieldChange<K extends keyof FAQInput>(
    field: K,
    value: FAQInput[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleEdit(record: FAQ) {
    setEditingRecord(record);
    setForm({
      question: record.question,
      answer: record.answer,
      displayOrder: record.displayOrder,
      status: record.status,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const question = form.question.trim();
    const answer = form.answer.trim();

    if (!question || !answer) {
      toast.error("Question and answer are required.");
      return;
    }

    if (question.length > 300 || answer.length > 3000) {
      toast.error("Question or answer exceeds the allowed length.");
      return;
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: FAQInput = {
      ...form,
      question,
      answer,
    };

    try {
      if (editingRecord) {
        await updateFAQ({
          id: editingRecord._id,
          body: payload,
        }).unwrap();

        toast.success("FAQ updated successfully.");
      } else {
        await createFAQ(payload).unwrap();
        toast.success("FAQ created successfully.");
        setPage(1);
      }

      resetForm();
      await refetch();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    }
  }

  async function handleDelete(record: FAQ) {
    const confirmed = window.confirm(
      `Delete this FAQ?\n\n"${record.question}"`,
    );

    if (!confirmed) return;

    setDeletingId(record._id);

    try {
      await deleteFAQ(record._id).unwrap();
      toast.success("FAQ deleted successfully.");

      if (data?.faqs.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await refetch();
      }

      if (editingRecord?._id === record._id) {
        resetForm();
      }
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setDeletingId(null);
    }
  }

  const records = data?.faqs ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">FAQs</h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage frequently asked questions, answers, ordering, and publication
          status.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">
          {editingRecord ? "Edit FAQ" : "Create FAQ"}
        </h2>

        <FAQForm
          form={form}
          isEditing={Boolean(editingRecord)}
          isSaving={isSaving}
          onFieldChange={handleFieldChange}
          onSubmit={handleSubmit}
          onCancel={resetForm}
        />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">FAQ List</h2>
            <p className="mt-1 text-sm text-slate-500">
              {pagination ? `${pagination.total} total FAQs` : "Manage FAQs"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Loading FAQs...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center">
            <p className="text-sm text-red-700">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700"
            >
              Try again
            </button>
          </div>
        ) : (
          <FAQTable
            records={records}
            deletingId={deletingId}
            isDeleting={deleteState.isLoading}
            onEdit={handleEdit}
            onDelete={(record) => void handleDelete(record)}
          />
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages || isFetching}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
