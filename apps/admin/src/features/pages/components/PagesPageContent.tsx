"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import {
  useCreatePageMutation,
  useGetPagesQuery,
  usePublishPageMutation,
  useUnpublishPageMutation,
  type Page,
} from "../api/pagesApi";

export default function PagesPageContent() {
  const [statusFilter, setStatusFilter] = useState<
    "all" | "draft" | "published"
  >("all");

  const { data, isLoading, isError } = useGetPagesQuery({
    page: 1,
    limit: 100,
    ...(statusFilter === "all" ? {} : { status: statusFilter }),
  });

  const [createPage, { isLoading: isCreating }] = useCreatePageMutation();
  const [publishPage] = usePublishPageMutation();
  const [unpublishPage] = useUnpublishPageMutation();

  async function handleCreatePage() {
    const title = window.prompt("Enter the page title:");

    if (!title?.trim()) return;

    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!slug) {
      toast.error("Please use a title containing English letters or numbers.");
      return;
    }

    try {
      const result = await createPage({
        title: title.trim(),
        slug,
        status: "draft",
        sections: [],
      }).unwrap();

      toast.success("Page draft created successfully.");

      window.location.href = `/dashboard/pages/${result.data._id}`;
    } catch {
      toast.error(
        "Could not create the page. Please check the title and slug.",
      );
    }
  }

  async function handlePublish(page: Page) {
    try {
      await publishPage(page._id).unwrap();
      toast.success("Page published successfully.");
    } catch {
      toast.error("Could not publish this page.");
    }
  }

  async function handleUnpublish(page: Page) {
    try {
      await unpublishPage(page._id).unwrap();
      toast.success("Page unpublished successfully.");
    } catch {
      toast.error("Could not unpublish this page.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pages</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage website pages, drafts, and published versions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreatePage}
          disabled={isCreating}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
        >
          {isCreating ? "Creating..." : "Create page"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "draft", "published"] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full border px-3 py-1.5 text-sm capitalize ${
              statusFilter === status
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:bg-muted"
            }`}
          >
            {status === "all" ? "All pages" : status}
          </button>
        ))}
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">Loading pages...</p>
      )}

      {isError && (
        <p className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
          Unable to load pages. Please refresh and try again.
        </p>
      )}

      {!isLoading && !isError && (
        <div className="overflow-hidden rounded-xl border border-border">
          {!data?.items.length ? (
            <div className="px-6 py-12 text-center">
              <h2 className="font-medium">No pages found</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a page to start building your website layout.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.items.map((page) => (
                <div
                  key={page._id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h2 className="truncate font-medium">{page.title}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      /{page.slug}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        page.status === "published"
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-amber-500/10 text-amber-600"
                      }`}
                    >
                      {page.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/pages/${page._id}`}
                      className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
                    >
                      Edit page
                    </Link>

                    {page.status === "published" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handlePublish(page)}
                          className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                        >
                          Publish updates
                        </button>

                        <button
                          type="button"
                          onClick={() => handleUnpublish(page)}
                          className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-muted"
                        >
                          Unpublish
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePublish(page)}
                        className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"
                      >
                        Publish
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
