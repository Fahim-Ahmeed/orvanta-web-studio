"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  useGetMediaQuery,
  type MediaSortBy,
  type MediaSortOrder,
} from "../../api/mediaApi";

import type { MediaItem, MediaResourceType } from "../../types/media.types";

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
  resourceType?: MediaResourceType | "all";
  title?: string;
}

function getMediaName(media: MediaItem): string {
  return (
    media.displayName ||
    media.originalFilename ||
    media.publicId.split("/").pop() ||
    "Untitled"
  );
}

export default function MediaPicker({
  isOpen,
  onClose,
  onSelect,
  resourceType = "image",
  title = "Choose media",
}: MediaPickerProps) {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("all");

  const sortBy: MediaSortBy = "createdAt";
  const sortOrder: MediaSortOrder = "desc";

  const { data, isLoading, isFetching, isError, refetch } = useGetMediaQuery(
    {
      page,
      limit: 12,
      folder,
      search,
      sortBy,
      sortOrder,
      ...(resourceType !== "all" ? { resourceType } : {}),
    },
    {
      skip: !isOpen,
    },
  );

  if (!isOpen) {
    return null;
  }

  const media = data?.media ?? [];
  const totalPages = data?.pagination.totalPages ?? 0;
  const total = data?.pagination.total ?? 0;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleFolderChange(value: string) {
    setFolder(value);
    setPage(1);
  }

  function handleSelect(item: MediaItem) {
    onSelect(item);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-picker-title"
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="media-picker-title"
              className="text-lg font-semibold text-slate-900"
            >
              {title}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Select an asset from your existing Media Library.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded-lg px-3 py-1.5 text-2xl text-slate-500 hover:bg-slate-100"
          >
            ×
          </button>
        </header>

        <div className="border-b border-slate-200 p-4 sm:p-5">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search filename, public ID or tags..."
              aria-label="Search media library"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Search
            </button>
          </form>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <label className="flex-1 text-sm text-slate-600">
              Folder
              <select
                value={folder}
                onChange={(event) => handleFolderChange(event.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="all">All folders</option>
                <option value="orvanta">orvanta — All media</option>
                <option value="orvanta/projects">Projects</option>
                <option value="orvanta/services">Services</option>
                <option value="orvanta/team">Team</option>
                <option value="orvanta/branding">Branding</option>
              </select>
            </label>

            <div className="flex items-end text-sm text-slate-500">
              {total} asset(s)
              {isFetching && (
                <span className="ml-2" role="status">
                  Loading...
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {isLoading && (
            <div
              role="status"
              className="py-16 text-center text-sm text-slate-500"
            >
              Loading media library...
            </div>
          )}

          {isError && !isLoading && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5 text-center"
            >
              <p className="text-sm text-red-700">Could not load media.</p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && media.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-semibold text-slate-800">No media found</p>

              <p className="mt-2 text-sm text-slate-500">
                Try another folder or search term.
              </p>
            </div>
          )}

          {!isLoading && !isError && media.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {media.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-indigo-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <div className="flex aspect-square items-center justify-center overflow-hidden bg-slate-100">
                    {item.resourceType === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.secureUrl}
                        alt={item.altText || getMediaName(item)}
                        loading="lazy"
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                    ) : item.resourceType === "video" ? (
                      <div className="p-3 text-center">
                        <span className="text-3xl">▶</span>
                        <p className="mt-2 text-xs text-slate-600">Video</p>
                      </div>
                    ) : (
                      <div className="p-3 text-center">
                        <span className="text-3xl">▤</span>
                        <p className="mt-2 text-xs text-slate-600">File</p>
                      </div>
                    )}
                  </div>

                  <div className="p-3">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {getMediaName(item)}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {item.folder}
                    </p>

                    <span className="mt-3 block rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs font-semibold text-indigo-700 group-hover:bg-indigo-600 group-hover:text-white">
                      Select media
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {totalPages > 0 && !isError && (
          <footer className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-sm text-slate-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || isFetching}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || isFetching}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </footer>
        )}
      </section>
    </div>
  );
}
