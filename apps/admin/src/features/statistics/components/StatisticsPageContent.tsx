"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import StatisticsForm from "./StatisticsForm";
import StatisticsTable from "./StatisticsTable";

import {
  useCreateStatisticsMutation,
  useDeleteStatisticsMutation,
  useGetStatisticsQuery,
  useUpdateStatisticsMutation,
} from "../api/statisticsApi";

import type { Statistics, StatisticsInput } from "../types/statistics.types";

const initialForm: StatisticsInput = {
  label: "",
  value: 0,
  prefix: "",
  suffix: "",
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

function toInput(record: Statistics): StatisticsInput {
  return {
    label: record.label,
    value: record.value,
    prefix: record.prefix ?? "",
    suffix: record.suffix ?? "",
    displayOrder: record.displayOrder,
    status: record.status,
  };
}

export default function StatisticsPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState<StatisticsInput>(initialForm);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetStatisticsQuery(currentPage);

  const [createRecord, { isLoading: isCreating }] =
    useCreateStatisticsMutation();

  const [updateRecord, { isLoading: isUpdating }] =
    useUpdateStatisticsMutation();

  const [deleteRecord, { isLoading: isDeleting }] =
    useDeleteStatisticsMutation();

  const records = data?.statistics ?? [];
  const pagination = data?.pagination;
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleFieldChange<K extends keyof StatisticsInput>(
    field: K,
    value: StatisticsInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCreate() {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
  }

  function handleEdit(record: Statistics) {
    setForm(toInput(record));
    setEditingId(record._id);
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const label = form.label.trim();

    if (!label || label.length > 100) {
      toast.error("Label is required and must not exceed 100 characters.");
      return;
    }

    if (!Number.isSafeInteger(form.value) || form.value < 0) {
      toast.error("Value must be a non-negative integer.");
      return;
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: StatisticsInput = {
      ...form,
      label,
    };

    try {
      if (editingId) {
        await updateRecord({
          id: editingId,
          body: payload,
        }).unwrap();

        toast.success("Statistic updated successfully.");
      } else {
        await createRecord(payload).unwrap();

        toast.success("Statistic created successfully.");
        setCurrentPage(1);
      }

      resetForm();
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  }

  async function handleDelete(record: Statistics) {
    const confirmed = window.confirm(
      `Delete "${record.label}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(record._id);

    try {
      await deleteRecord(record._id).unwrap();

      toast.success("Statistic deleted successfully.");

      if (records.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        refetch();
      }
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Company Statistics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage numeric counters, display order, and publication status.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Statistic
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingId ? "Edit Statistic" : "Create Statistic"}
          </h2>

          <StatisticsForm
            form={form}
            isEditing={Boolean(editingId)}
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
            Statistics Records
          </h2>

          {isFetching && !isLoading && (
            <span className="text-xs text-slate-500">Refreshing...</span>
          )}
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading statistics...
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
          <StatisticsTable
            records={records}
            deletingId={deletingId}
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
                disabled={currentPage >= pagination.totalPages || isFetching}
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
