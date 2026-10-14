"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import {
  useConfirmMediaUploadMutation,
  useCreateMediaUploadSignatureMutation,
  useGetMediaQuery,
  useSyncMediaMutation,
} from "../api/mediaApi";

import type { MediaItem, MediaResourceType } from "../types/media.types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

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

interface CloudinaryUploadResponse {
  asset_id?: string;
  public_id?: string;
  resource_type?: MediaResourceType;
  asset_folder?: string;
  error?: {
    message?: string;
  };
}

export default function MediaPageContent() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [resourceType, setResourceType] = useState<MediaResourceType | "all">(
    "all",
  );
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({
    completed: 0,
    total: 0,
  });
  const [selectedFolder, setSelectedFolder] = useState("orvanta");
  const [newFolderName, setNewFolderName] = useState("");
  const [createNewFolder, setCreateNewFolder] = useState(false);
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetMediaQuery({
      page,
      limit: 24,
      folder: "all",
      search,
      ...(resourceType !== "all" ? { resourceType } : {}),
    });

  const [syncMedia, { isLoading: isSyncing }] = useSyncMediaMutation();
  const [createUploadSignature] = useCreateMediaUploadSignatureMutation();
  const [confirmMediaUpload] = useConfirmMediaUploadMutation();

  const media = data?.media ?? [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages ?? 0;
  const total = pagination?.total ?? 0;

  async function handleSync() {
    try {
      const result = await syncMedia().unwrap();

      toast.success(`Media sync completed. ${result.synced} assets processed.`);

      await refetch();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleUpload() {
    if (selectedFiles.length === 0) {
      toast.error("Please select at least one file.");
      return;
    }

    setIsUploading(true);

    setUploadProgress({
      completed: 0,
      total: selectedFiles.length,
    });

    let completed = 0;
    let failed = 0;

    try {
      for (const file of selectedFiles) {
        try {
          let uploadType: MediaResourceType;

          if (file.type.startsWith("image/")) {
            uploadType = "image";
          } else if (file.type.startsWith("video/")) {
            uploadType = "video";
          } else {
            uploadType = "raw";
          }

          // 1. Request a signed upload from our API.
          const folder = createNewFolder
            ? `orvanta/${newFolderName.trim()}`
            : selectedFolder;

          if (
            createNewFolder &&
            (!newFolderName.trim() ||
              !newFolderName
                .trim()
                .split("/")
                .every((part) => /^[a-zA-Z0-9_-]+$/.test(part)))
          ) {
            toast.error(
              "Enter a valid folder name. Use letters, numbers, hyphens or underscores.",
            );
            setIsUploading(false);
            return;
          }

          const signatureResponse = await createUploadSignature({
            resourceType: uploadType,
            folder,
          }).unwrap();

          const signature = signatureResponse.signature;

          // 2. Upload directly to Cloudinary.
          const formData = new FormData();

          formData.append("file", file);
          formData.append("api_key", signature.apiKey);
          formData.append("timestamp", String(signature.timestamp));
          formData.append("signature", signature.signature);
          formData.append("asset_folder", signature.folder);

          const response = await fetch(
            `https://api.cloudinary.com/v1_1/${signature.cloudName}/${uploadType}/upload`,
            {
              method: "POST",
              body: formData,
            },
          );

          const uploadResult =
            (await response.json()) as CloudinaryUploadResponse;

          if (!response.ok) {
            throw new Error(
              uploadResult.error?.message ||
                `Cloudinary upload failed for ${file.name}.`,
            );
          }

          if (
            !uploadResult.asset_id ||
            !uploadResult.public_id ||
            uploadResult.resource_type !== uploadType
          ) {
            throw new Error(`Invalid Cloudinary response for ${file.name}.`);
          }

          // 3. Confirm the upload and save its record in MongoDB.
          await confirmMediaUpload({
            assetId: uploadResult.asset_id,
            publicId: uploadResult.public_id,
            resourceType: uploadType,
            folder: signature.folder,
          }).unwrap();

          completed += 1;
        } catch (error: unknown) {
          failed += 1;

          toast.error(`${file.name}: ${getErrorMessage(error)}`, {
            duration: 6000,
          });
        } finally {
          setUploadProgress({
            completed: completed + failed,
            total: selectedFiles.length,
          });
        }
      }

      if (completed > 0) {
        toast.success(`${completed} file(s) uploaded and saved successfully.`);

        setPage(1);
        setSearch("");
        setSearchInput("");
        setResourceType("all");

        await refetch();
      }

      if (failed === 0) {
        setSelectedFiles([]);
        setIsUploadOpen(false);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } else {
        toast.error(
          `${failed} file(s) could not be completed. Check the errors and retry only after verifying their Cloudinary status.`,
        );
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsUploading(false);
    }
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleTypeChange(value: MediaResourceType | "all") {
    setResourceType(value);
    setPage(1);
  }

  function handleSelectFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    setSelectedFiles(files);
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Content workspace
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Media Library
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage images, videos and other assets stored in Cloudinary.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsUploadOpen((open) => !open)}
            disabled={isUploading}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploadOpen ? "Close Upload" : "Upload Files"}
          </button>

          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing || isUploading}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSyncing ? "Syncing assets..." : "Sync Cloudinary"}
          </button>
        </div>
      </header>

      {isUploadOpen && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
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
                  <span className="shrink-0 text-sm text-slate-500">
                    orvanta/
                  </span>

                  <input
                    id="new-media-folder"
                    type="text"
                    value={newFolderName}
                    onChange={(event) => setNewFolderName(event.target.value)}
                    placeholder="e.g. campaigns"
                    disabled={isUploading}
                    className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  You can also enter nested paths, such as campaigns/summer.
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
            onChange={handleSelectFiles}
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
                        ? (uploadProgress.completed / uploadProgress.total) *
                          100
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
              onClick={handleUpload}
              disabled={isUploading || selectedFiles.length === 0}
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUploading ? "Uploading..." : "Start Upload"}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedFiles([]);

                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              disabled={isUploading || selectedFiles.length === 0}
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Clear files
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <form onSubmit={handleSearch} className="flex flex-1 gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search filename, public ID or tags..."
              aria-label="Search media"
              className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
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
                onClick={() => handleTypeChange(value)}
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

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{total}</span> assets
            {search ? ` matching "${search}"` : " in your library"}
          </p>

          {isFetching && !isLoading && (
            <span className="text-xs text-slate-500">Refreshing...</span>
          )}
        </div>
      </div>

      {isLoading && (
        <div
          role="status"
          className="rounded-2xl border border-slate-200 bg-white py-16 text-center text-sm text-slate-500"
        >
          Loading media library...
        </div>
      )}

      {isError && !isLoading && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5"
        >
          <p className="text-sm text-red-700">{getErrorMessage(error)}</p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && media.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl">
            ◇
          </div>

          <h2 className="mt-4 font-semibold text-slate-900">No media found</h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Your library has no matching assets. Upload new files, sync
            Cloudinary or clear your search filters.
          </p>
        </div>
      )}

      {!isLoading && !isError && media.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {media.map((item) => (
              <button
                key={item._id}
                type="button"
                onClick={() => setSelectedMedia(item)}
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
                      <p className="mt-2 text-xs font-medium text-slate-600">
                        Video
                      </p>
                    </div>
                  ) : (
                    <div className="px-3 text-center">
                      <span className="text-3xl">▤</span>
                      <p className="mt-2 text-xs font-medium text-slate-600">
                        File
                      </p>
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

          {totalPages > 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages} · {total} assets
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1 || isFetching}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={page >= totalPages || isFetching}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {selectedMedia && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedMedia(null);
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
              <h2
                id="media-detail-title"
                className="font-semibold text-slate-900"
              >
                Media details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedMedia(null)}
                aria-label="Close media details"
                className="rounded-lg px-3 py-1.5 text-xl text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <div className="grid gap-5 p-5 md:grid-cols-2">
              <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                {selectedMedia.resourceType === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selectedMedia.secureUrl}
                    alt={
                      selectedMedia.altText ||
                      selectedMedia.originalFilename ||
                      "Media preview"
                    }
                    className="max-h-[50vh] w-full object-contain"
                  />
                ) : selectedMedia.resourceType === "video" ? (
                  <video
                    src={selectedMedia.secureUrl}
                    controls
                    className="max-h-[50vh] w-full"
                  />
                ) : (
                  <a
                    href={selectedMedia.secureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-semibold text-indigo-600 underline"
                  >
                    Open file
                  </a>
                )}
              </div>

              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-slate-500">Filename</dt>
                  <dd className="mt-1 break-words font-medium text-slate-900">
                    {selectedMedia.displayName ||
                      selectedMedia.originalFilename ||
                      "Untitled"}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Public ID</dt>
                  <dd className="mt-1 break-all font-mono text-xs text-slate-700">
                    {selectedMedia.publicId}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-slate-500">Format</dt>
                    <dd className="mt-1 font-medium uppercase text-slate-900">
                      {selectedMedia.format}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">Size</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {formatBytes(selectedMedia.bytes)}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">Dimensions</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {selectedMedia.width && selectedMedia.height
                        ? `${selectedMedia.width} × ${selectedMedia.height}`
                        : "Not available"}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-slate-500">Type</dt>
                    <dd className="mt-1 font-medium capitalize text-slate-900">
                      {selectedMedia.resourceType}
                    </dd>
                  </div>
                </div>

                <div>
                  <dt className="text-slate-500">Folder</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {selectedMedia.folder}
                  </dd>
                </div>

                <div>
                  <dt className="text-slate-500">Uploaded</dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {formatDate(selectedMedia.createdAt)}
                  </dd>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard
                        .writeText(selectedMedia.secureUrl)
                        .then(() => toast.success("Media URL copied."))
                        .catch(() => toast.error("Could not copy the URL."));
                    }}
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Copy URL
                  </button>

                  <a
                    href={selectedMedia.secureUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Open original
                  </a>
                </div>
              </dl>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
