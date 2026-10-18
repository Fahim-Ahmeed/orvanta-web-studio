"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import ClientPartnerForm from "./ClientPartnerForm";
import ClientPartnersTable from "./ClientPartnersTable";

import {
  useCreateClientPartnerMutation,
  useDeleteClientPartnerMutation,
  useGetClientPartnersQuery,
  useUpdateClientPartnerMutation,
} from "../api/clientPartnerApi";

import type {
  ClientPartner,
  ClientPartnerInput,
  ClientPartnerType,
} from "../types/client-partner.types";

const initialForm: ClientPartnerInput = {
  name: "",
  type: "client",
  description: "",
  websiteUrl: "",
  logoAssetId: "",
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

function toInput(record: ClientPartner): ClientPartnerInput {
  return {
    name: record.name,
    type: record.type,
    description: record.description,
    websiteUrl: record.websiteUrl,
    logoAssetId: record.logoAssetId,
    displayOrder: record.displayOrder,
    status: record.status,
  };
}

export default function ClientsPartnersPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterType, setFilterType] = useState<ClientPartnerType | "all">(
    "all",
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState<ClientPartnerInput>(initialForm);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetClientPartnersQuery({
      page: currentPage,
      type: filterType,
    });

  const [createRecord, { isLoading: isCreating }] =
    useCreateClientPartnerMutation();

  const [updateRecord, { isLoading: isUpdating }] =
    useUpdateClientPartnerMutation();

  const [deleteRecord, { isLoading: isDeleting }] =
    useDeleteClientPartnerMutation();

  const records = data?.data ?? [];
  const pagination = data?.pagination;
  const isSaving = isCreating || isUpdating;

  const editingRecord =
    editingId === null
      ? null
      : (records.find((record) => record._id === editingId) ?? null);

  function resetForm() {
    setForm({ ...initialForm });
    setEditingId(null);
    setShowForm(false);
  }

  function handleFieldChange<K extends keyof ClientPartnerInput>(
    field: K,
    value: ClientPartnerInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCreate() {
    setForm({ ...initialForm });
    setEditingId(null);
    setShowForm(true);
  }

  function handleEdit(record: ClientPartner) {
    setForm(toInput(record));
    setEditingId(record._id);
    setShowForm(true);
  }

  function handleFilterChange(value: string) {
    setFilterType(value as ClientPartnerType | "all");
    setCurrentPage(1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();
    const websiteUrl = form.websiteUrl.trim();

    if (name.length < 2 || name.length > 150) {
      toast.error("Name must contain 2-150 characters.");
      return;
    }

    if (description.length > 1000) {
      toast.error("Description must not exceed 1000 characters.");
      return;
    }

    if (websiteUrl) {
      try {
        const parsedUrl = new URL(websiteUrl);

        if (
          !["http:", "https:"].includes(parsedUrl.protocol) ||
          !parsedUrl.hostname
        ) {
          toast.error("Enter a valid HTTP or HTTPS website URL.");
          return;
        }
      } catch {
        toast.error("Enter a valid HTTP or HTTPS website URL.");
        return;
      }
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: ClientPartnerInput = {
      ...form,
      name,
      description,
      websiteUrl,
    };

    try {
      if (editingId) {
        await updateRecord({
          id: editingId,
          body: payload,
        }).unwrap();

        toast.success("Client/partner updated successfully.");
      } else {
        await createRecord(payload).unwrap();

        toast.success("Client/partner created successfully.");
        setCurrentPage(1);
      }

      resetForm();
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  }

  async function handleDelete(record: ClientPartner) {
    const confirmed = window.confirm(
      `Delete "${record.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(record._id);

    try {
      await deleteRecord(record._id).unwrap();

      toast.success("Client/partner deleted successfully.");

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
            Clients &amp; Partners
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage client relationships, partner logos, and publication status.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Client / Partner
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingId ? "Edit Client / Partner" : "Create Client / Partner"}
          </h2>

          <ClientPartnerForm
            editingRecord={editingRecord}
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
            Client &amp; Partner Records
          </h2>

          <div className="flex items-center gap-3">
            <label className="text-sm text-slate-600">
              Filter
              <select
                value={filterType}
                onChange={(event) => handleFilterChange(event.target.value)}
                className="ml-2 rounded-lg border border-slate-300 bg-white px-3 py-2"
              >
                <option value="all">All</option>
                <option value="client">Clients</option>
                <option value="partner">Partners</option>
              </select>
            </label>

            {isFetching && !isLoading && (
              <span className="text-xs text-slate-500">Refreshing...</span>
            )}
          </div>
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading clients and partners...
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
          <ClientPartnersTable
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
