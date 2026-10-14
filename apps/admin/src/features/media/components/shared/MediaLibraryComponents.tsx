"use client";
import { useState } from "react";
import type { ChangeEvent, FormEvent, RefObject } from "react";

import type { MediaItem, MediaResourceType } from "../../types/media.types";
import type {
  MediaSortBy,
  MediaSortOrder,
  MediaUsageResponse,
} from "../../api/mediaApi";

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

interface MediaUploadPanelProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFiles: File[];
  isUploading: boolean;
  uploadProgress: { completed: number; total: number };
  selectedFolder: string;
  setSelectedFolder: (folder: string) => void;
  newFolderName: string;
  setNewFolderName: (name: string) => void;
  createNewFolder: boolean;
  setCreateNewFolder: (value: boolean) => void;
  onSelectFiles: (event: ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
  onClearFiles: () => void;
}

export function MediaUploadPanel({
  fileInputRef,
  selectedFiles,
  isUploading,
  uploadProgress,
  selectedFolder,
  setSelectedFolder,
  newFolderName,
  setNewFolderName,
  createNewFolder,
  setCreateNewFolder,
  onSelectFiles,
  onUpload,
  onClearFiles,
}: MediaUploadPanelProps) {
  return (
    <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Upload media</h2>

      <p className="mt-1 text-sm text-slate-500">
        Select images, videos or supported files to upload to Cloudinary.
      </p>

      <div className="mt-4 space-y-3">
        <label
          htmlFor="media-folder"
          className="block text-sm font-medium text-slate-700"
        >
          Destination folder
        </label>

        <select
          id="media-folder"
          value={createNewFolder ? "new" : selectedFolder}
          onChange={(event) => {
            if (event.target.value === "new") {
              setCreateNewFolder(true);
            } else {
              setCreateNewFolder(false);
              setSelectedFolder(event.target.value);
              setNewFolderName("");
            }
          }}
          disabled={isUploading}
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="orvanta">orvanta — Root folder</option>
          <option value="orvanta/projects">orvanta/projects</option>
          <option value="orvanta/services">orvanta/services</option>
          <option value="orvanta/team">orvanta/team</option>
          <option value="orvanta/branding">orvanta/branding</option>
          <option value="new">+ Create new folder</option>
        </select>

        {createNewFolder && (
          <div>
            <label
              htmlFor="new-media-folder"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              New child folder name
            </label>

            <div className="flex items-center gap-2">
              <span className="shrink-0 text-sm text-slate-500">orvanta/</span>

              <input
                id="new-media-folder"
                type="text"
                value={newFolderName}
                onChange={(event) => setNewFolderName(event.target.value)}
                placeholder="e.g. campaigns/summer"
                disabled={isUploading}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Nested folders are supported, e.g. campaigns/summer.
            </p>
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv"
        disabled={isUploading}
        onChange={onSelectFiles}
        className="mt-4 block w-full cursor-pointer rounded-xl border border-slate-300 p-3 text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:font-semibold file:text-indigo-700"
      />

      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-slate-700">
            {selectedFiles.length} file(s) selected
          </p>

          <ul className="max-h-40 space-y-1 overflow-y-auto text-sm text-slate-500">
            {selectedFiles.map((file, index) => (
              <li
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex items-center justify-between gap-3"
              >
                <span className="truncate">{file.name}</span>
                <span className="shrink-0">{formatBytes(file.size)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isUploading && (
        <div className="mt-4" role="status" aria-live="polite">
          <div className="mb-2 flex justify-between text-sm text-slate-600">
            <span>Processing files...</span>
            <span>
              {uploadProgress.completed}/{uploadProgress.total}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{
                width: `${
                  uploadProgress.total > 0
                    ? (uploadProgress.completed / uploadProgress.total) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onUpload}
          disabled={isUploading || selectedFiles.length === 0}
          className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : "Start Upload"}
        </button>

        <button
          type="button"
          onClick={onClearFiles}
          disabled={isUploading || selectedFiles.length === 0}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Clear files
        </button>
      </div>
    </section>
  );
}

interface MediaFilterBarProps {
  searchInput: string;
  setSearchInput: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  search: string;
  resourceType: MediaResourceType | "all";
  onTypeChange: (value: MediaResourceType | "all") => void;
  folder: string;
  onFolderChange: (value: string) => void;
  sortBy: MediaSortBy;
  onSortByChange: (value: MediaSortBy) => void;
  sortOrder: MediaSortOrder;
  onSortOrderChange: (value: MediaSortOrder) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  total: number;
  isFetching: boolean;
}

export function MediaFilterBar({
  searchInput,
  setSearchInput,
  onSearch,
  search,
  resourceType,
  onTypeChange,
  folder,
  onFolderChange,
  sortBy,
  onSortByChange,
  sortOrder,
  onSortOrderChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  total,
  isFetching,
}: MediaFilterBarProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={onSearch} className="flex min-w-0 flex-1 gap-2">
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search filename, public ID or tags..."
            aria-label="Search media"
            className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All files"],
              ["image", "Images"],
              ["video", "Videos"],
              ["raw", "Other files"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => onTypeChange(value)}
              aria-pressed={resourceType === value}
              className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
                resourceType === value
                  ? "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm text-slate-600">
          Folder
          <select
            value={folder}
            onChange={(event) => onFolderChange(event.target.value)}
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="all">All folders</option>
            <option value="orvanta">orvanta — All media</option>
            <option value="orvanta/projects">Projects</option>
            <option value="orvanta/services">Services</option>
            <option value="orvanta/team">Team</option>
            <option value="orvanta/branding">Branding</option>
          </select>
        </label>

        <label className="text-sm text-slate-600">
          Sort by
          <select
            value={sortBy}
            onChange={(event) =>
              onSortByChange(event.target.value as MediaSortBy)
            }
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="createdAt">Upload date</option>
            <option value="originalFilename">Filename</option>
            <option value="bytes">File size</option>
            <option value="format">Format</option>
          </select>
        </label>

        <label className="text-sm text-slate-600">
          Sort order
          <select
            value={sortOrder}
            onChange={(event) =>
              onSortOrderChange(event.target.value as MediaSortOrder)
            }
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700"
          >
            <option value="desc">
              {sortBy === "createdAt" ? "Newest first" : "Descending"}
            </option>
            <option value="asc">
              {sortBy === "createdAt" ? "Oldest first" : "Ascending"}
            </option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-sm text-slate-600">
            From
            <input
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => onDateFromChange(event.target.value)}
              className="mt-1 block w-full min-w-0 rounded-xl border border-slate-300 px-2 py-2.5 text-sm text-slate-700"
            />
          </label>

          <label className="text-sm text-slate-600">
            To
            <input
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => onDateToChange(event.target.value)}
              className="mt-1 block w-full min-w-0 rounded-xl border border-slate-300 px-2 py-2.5 text-sm text-slate-700"
            />
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
        <p className="text-sm text-slate-500">
          <span className="font-semibold text-slate-900">{total}</span> assets
          {search ? ` matching "${search}"` : " in your library"}
        </p>

        {isFetching && (
          <span className="text-xs text-slate-500">Refreshing...</span>
        )}
      </div>
    </section>
  );
}

interface MediaGridProps {
  media: MediaItem[];
  onSelect: (item: MediaItem) => void;
}

export function MediaGrid({ media, onSelect }: MediaGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
      {media.map((item) => (
        <button
          key={item._id}
          type="button"
          onClick={() => onSelect(item)}
          className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-slate-100">
            {item.resourceType === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.secureUrl}
                alt={
                  item.altText ||
                  item.displayName ||
                  item.originalFilename ||
                  "Media asset"
                }
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            ) : item.resourceType === "video" ? (
              <div className="px-3 text-center">
                <span className="text-3xl">▶</span>
                <p className="mt-2 text-xs font-medium text-slate-600">Video</p>
              </div>
            ) : (
              <div className="px-3 text-center">
                <span className="text-3xl">▤</span>
                <p className="mt-2 text-xs font-medium text-slate-600">File</p>
              </div>
            )}

            <span className="absolute left-2 top-2 rounded-md bg-slate-950/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              {item.format}
            </span>
          </div>

          <div className="p-3">
            <p className="truncate text-sm font-semibold text-slate-800">
              {item.displayName ||
                item.originalFilename ||
                item.publicId.split("/").pop()}
            </p>

            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="truncate text-xs text-slate-500">
                {item.folder}
              </span>
              <span className="shrink-0 text-xs text-slate-500">
                {formatBytes(item.bytes)}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-400">
              {formatDate(item.createdAt)}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}

interface MediaPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
}

export function MediaPagination({
  page,
  totalPages,
  total,
  isFetching,
  onPageChange,
}: MediaPaginationProps) {
  if (totalPages <= 0) return null;

  return (
    <nav
      aria-label="Media pagination"
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-slate-500">
        Page {page} of {totalPages} · {total} assets
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1 || isFetching}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Previous
        </button>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages || isFetching}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </nav>
  );
}

interface MediaPreviewModalProps {
  media: MediaItem;
  onClose: () => void;
  onSaveMetadata: (
    mediaId: string,
    input: {
      displayName: string;
      altText: string;
      tags: string[];
    },
  ) => Promise<void>;
  isSavingMetadata: boolean;
  onEditImage: () => void;

  usage?: MediaUsageResponse;
  isLoadingUsage: boolean;
  isFetchingUsage: boolean;
  isUsageError: boolean;
  usageErrorMessage: string;
  onRetryUsage: () => void;

  onDeleteMedia: (mediaId: string) => Promise<void>;
  isDeletingMedia: boolean;
}

export function MediaPreviewModal({
  media,
  onClose,
  onSaveMetadata,
  isSavingMetadata,
  onEditImage,
  usage,
  isLoadingUsage,
  isFetchingUsage,
  isUsageError,
  usageErrorMessage,
  onRetryUsage,
  onDeleteMedia,
  isDeletingMedia,
}: MediaPreviewModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(media.displayName ?? "");
  const [altText, setAltText] = useState(media.altText ?? "");
  const [tagsInput, setTagsInput] = useState(media.tags?.join(", ") ?? "");
  const [saveError, setSaveError] = useState("");
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const isCheckingUsage = isLoadingUsage || isFetchingUsage;

  const canDeleteMedia =
    Boolean(usage) &&
    !isCheckingUsage &&
    !isUsageError &&
    usage?.usageCount === 0 &&
    !isDeletingMedia;

  async function handleDelete() {
    setDeleteError("");

    if (!canDeleteMedia) {
      setDeleteError(
        "Deletion is unavailable until the usage check succeeds and confirms that this asset is unused.",
      );
      return;
    }

    try {
      await onDeleteMedia(media._id);
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Could not delete this media asset.",
      );
    }
  }
  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError("");

    if (displayName.length > 150 || altText.length > 500) {
      setSaveError(
        "Display name must be at most 150 characters and alt text at most 500 characters.",
      );
      return;
    }

    const tags = [
      ...new Set(
        tagsInput
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      ),
    ];

    if (tags.length > 30 || tags.some((tag) => tag.length > 50)) {
      setSaveError(
        "Use at most 30 tags, with each tag no longer than 50 characters.",
      );
      return;
    }

    try {
      await onSaveMetadata(media._id, {
        displayName: displayName.trim(),
        altText: altText.trim(),
        tags,
      });

      setIsEditing(false);
    } catch (error: unknown) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not save media metadata.",
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSavingMetadata) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="media-detail-title"
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 id="media-detail-title" className="font-semibold text-slate-900">
            Media details
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSavingMetadata}
            aria-label="Close media details"
            className="rounded-lg px-3 py-1.5 text-xl text-slate-500 hover:bg-slate-100 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
            {media.resourceType === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={media.secureUrl}
                alt={media.altText || media.originalFilename || "Media preview"}
                className="max-h-[50vh] w-full object-contain"
              />
            ) : media.resourceType === "video" ? (
              <video
                src={media.secureUrl}
                controls
                className="max-h-[50vh] w-full"
              />
            ) : (
              <a
                href={media.secureUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-indigo-600 underline"
              >
                Open file
              </a>
            )}
          </div>

          <div className="space-y-4">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Display name</dt>
                <dd className="mt-1 break-words font-medium text-slate-900">
                  {media.displayName || media.originalFilename || "Untitled"}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">Public ID</dt>
                <dd className="mt-1 break-all font-mono text-xs text-slate-700">
                  {media.publicId}
                </dd>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-slate-500">Format</dt>
                  <dd className="mt-1 font-medium uppercase text-slate-900">
                    {media.format}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Size</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {formatBytes(media.bytes)}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Dimensions</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {media.width && media.height
                      ? `${media.width} × ${media.height}`
                      : "Not available"}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Type</dt>
                  <dd className="mt-1 font-medium capitalize text-slate-900">
                    {media.resourceType}
                  </dd>
                </div>
              </div>

              <div>
                <dt className="text-slate-500">Folder</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {media.folder}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">Uploaded</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {formatDate(media.createdAt)}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setIsEditing((value) => !value)}
                disabled={isSavingMetadata}
                className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isEditing ? "Cancel editing" : "Edit Metadata"}
              </button>

              {media.resourceType === "image" && (
                <button
                  type="button"
                  onClick={onEditImage}
                  disabled={isSavingMetadata}
                  className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
                >
                  Edit Image
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard
                    .writeText(media.secureUrl)
                    .catch(() => {
                      setSaveError("Could not copy the URL to clipboard.");
                    });
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Copy URL
              </button>

              <a
                href={media.secureUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Open original
              </a>
            </div>
            {/* Media usage and safe deletion */}
            <section
              aria-labelledby="media-usage-title"
              className="space-y-3 rounded-xl border border-slate-200 p-4"
            >
              <div>
                <h3
                  id="media-usage-title"
                  className="font-semibold text-slate-900"
                >
                  Usage & deletion
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Check whether this asset is referenced by a project thumbnail
                  before deleting it.
                </p>
              </div>

              {isCheckingUsage && (
                <p role="status" className="text-sm text-slate-500">
                  Checking media usage...
                </p>
              )}

              {isUsageError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3"
                >
                  <p className="text-sm text-red-700">
                    {usageErrorMessage ||
                      "Could not verify media usage. Deletion is disabled for safety."}
                  </p>

                  <button
                    type="button"
                    onClick={onRetryUsage}
                    disabled={isCheckingUsage || isDeletingMedia}
                    className="mt-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Retry usage check
                  </button>
                </div>
              )}

              {!isCheckingUsage && !isUsageError && usage && (
                <>
                  <p className="text-sm text-slate-700">
                    Usage count:{" "}
                    <span className="font-semibold">{usage.usageCount}</span>
                  </p>

                  {usage.usageCount > 0 ? (
                    <div
                      role="status"
                      className="rounded-lg border border-amber-200 bg-amber-50 p-3"
                    >
                      <p className="text-sm font-semibold text-amber-900">
                        This asset is currently in use.
                      </p>

                      <p className="mt-1 text-xs text-amber-800">
                        Remove or replace its references before deleting this
                        asset.
                      </p>

                      <ul className="mt-3 space-y-2">
                        {usage.usages.map((item) => (
                          <li
                            key={`${item.type}-${item.id}`}
                            className="rounded-lg border border-amber-100 bg-white p-3"
                          >
                            <p className="text-sm font-medium text-slate-900">
                              {item.title || "Untitled project"}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Reference: {item.type}
                            </p>

                            <p className="mt-1 break-all text-xs text-slate-500">
                              Slug: {item.slug || "Not available"}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                      No project thumbnail references were found. You can
                      proceed with deletion.
                    </p>
                  )}
                </>
              )}

              {!isConfirmingDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteError("");
                    setIsConfirmingDelete(true);
                  }}
                  disabled={!canDeleteMedia || isSavingMetadata || isEditing}
                  className="rounded-lg border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Delete media
                </button>
              ) : (
                <div className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-sm font-semibold text-red-900">
                    Permanently delete this media asset?
                  </p>

                  <p className="text-xs text-red-800">
                    This action cannot be undone. The original Cloudinary asset
                    will also be deleted if the server confirms the operation.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsConfirmingDelete(false);
                        setDeleteError("");
                      }}
                      disabled={isDeletingMedia}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      disabled={!canDeleteMedia}
                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isDeletingMedia ? "Deleting..." : "Confirm deletion"}
                    </button>
                  </div>
                </div>
              )}

              {deleteError && (
                <p role="alert" className="text-sm text-red-600">
                  {deleteError}
                </p>
              )}
            </section>

            {isEditing && (
              <form
                onSubmit={handleSave}
                className="space-y-4 border-t border-slate-100 pt-4"
              >
                <div>
                  <label
                    htmlFor="media-display-name"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Display name
                  </label>

                  <input
                    id="media-display-name"
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    maxLength={150}
                    disabled={isSavingMetadata}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    {displayName.length}/150 characters
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="media-alt-text"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Alt text
                  </label>

                  <textarea
                    id="media-alt-text"
                    value={altText}
                    onChange={(event) => setAltText(event.target.value)}
                    maxLength={500}
                    rows={3}
                    disabled={isSavingMetadata}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                  />

                  <p className="mt-1 text-xs text-slate-400">
                    {altText.length}/500 characters
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="media-tags"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Tags
                  </label>

                  <input
                    id="media-tags"
                    value={tagsInput}
                    onChange={(event) => setTagsInput(event.target.value)}
                    disabled={isSavingMetadata}
                    placeholder="project, website, banner"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                  />

                  <p className="mt-1 text-xs text-slate-500">
                    Separate tags with commas. Maximum 30 tags.
                  </p>
                </div>

                {saveError && (
                  <p role="alert" className="text-sm text-red-600">
                    {saveError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSavingMetadata}
                  className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingMetadata ? "Saving metadata..." : "Save Metadata"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
