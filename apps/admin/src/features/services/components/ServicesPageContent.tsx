"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import ServiceForm from "./ServiceForm";
import ServicesTable from "./ServicesTable";
import {
  useCreateServiceMutation,
  useDeleteServiceMutation,
  useGetServicesQuery,
  useUpdateServiceMutation,
} from "../api/serviceApi";
import type { Service, ServiceInput } from "../types/service.types";

const initialForm: ServiceInput = {
  title: "",
  slug: "",
  description: "",
  icon: "",
  mediaAssetId: null,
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

function toInput(service: Service): ServiceInput {
  return {
    title: service.title,
    slug: service.slug,
    description: service.description,
    icon: service.icon ?? "",
    mediaAssetId: service.mediaAssetId ?? null,
    displayOrder: service.displayOrder,
    status: service.status,
  };
}

export default function ServicesPageContent() {
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(
    null,
  );
  const [form, setForm] = useState<ServiceInput>(initialForm);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetServicesQuery(currentPage);

  const [createService, { isLoading: isCreating }] = useCreateServiceMutation();

  const [updateService, { isLoading: isUpdating }] = useUpdateServiceMutation();

  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation();

  const services = data?.services ?? [];
  const pagination = data?.pagination;
  const isSaving = isCreating || isUpdating;

  function resetForm() {
    setForm(initialForm);
    setEditingServiceId(null);
    setShowForm(false);
  }

  function handleFieldChange<K extends keyof ServiceInput>(
    field: K,
    value: ServiceInput[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function handleCreate() {
    setForm(initialForm);
    setEditingServiceId(null);
    setShowForm(true);
  }

  function handleEdit(service: Service) {
    setForm(toInput(service));
    setEditingServiceId(service._id);
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const title = form.title.trim();
    const slug = form.slug.trim().toLowerCase();
    const description = form.description.trim();

    if (!title || !slug || !description) {
      toast.error("Title, slug, and description are required.");
      return;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      toast.error(
        "Slug must use lowercase letters, numbers, and single hyphens.",
      );
      return;
    }

    if (!Number.isSafeInteger(form.displayOrder) || form.displayOrder < 0) {
      toast.error("Display order must be a non-negative integer.");
      return;
    }

    const payload: ServiceInput = {
      ...form,
      title,
      slug,
      description,
      icon: form.icon.trim(),
    };

    try {
      if (editingServiceId) {
        await updateService({
          id: editingServiceId,
          body: payload,
        }).unwrap();

        toast.success("Service updated successfully.");
      } else {
        await createService(payload).unwrap();

        toast.success("Service created successfully.");
      }

      resetForm();
      refetch();
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    }
  }

  async function handleDelete(service: Service) {
    const confirmed = window.confirm(
      `Delete "${service.title}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingServiceId(service._id);

    try {
      await deleteService(service._id).unwrap();

      toast.success("Service deleted successfully.");

      if (services.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        refetch();
      }
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError));
    } finally {
      setDeletingServiceId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Services</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage service descriptions, icons, media, and publication status.
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={handleCreate}
            className="rounded-xl bg-indigo-600 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Service
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-900">
            {editingServiceId ? "Edit Service" : "Create Service"}
          </h2>

          <ServiceForm
            form={form}
            isEditing={Boolean(editingServiceId)}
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
            Service Records
          </h2>

          {isFetching && !isLoading && (
            <span className="text-xs text-slate-500">Refreshing...</span>
          )}
        </div>

        {isLoading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading services...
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
          <ServicesTable
            services={services}
            deletingServiceId={deletingServiceId}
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
