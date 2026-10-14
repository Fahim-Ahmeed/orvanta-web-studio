"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "sonner";
import ImageEditorModal from "./shared/ImageEditorModal";
import {
  useConfirmMediaUploadMutation,
  useCreateMediaUploadSignatureMutation,
  useDeleteMediaMutation,
  useGetMediaQuery,
  useGetMediaUsageQuery,
  useSyncMediaMutation,
  useUpdateMediaMetadataMutation,
  type MediaSortBy,
  type MediaSortOrder,
} from "../api/mediaApi";

import type { MediaItem, MediaResourceType } from "../types/media.types";

import {
  MediaFilterBar,
  MediaGrid,
  MediaPagination,
  MediaPreviewModal,
  MediaUploadPanel,
} from "./shared/MediaLibraryComponents";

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
  const [isImageEditorOpen, setIsImageEditorOpen] = useState(false);
  const [folder, setFolder] = useState("all");
  const [updateMediaMetadata, { isLoading: isSavingMetadata }] =
    useUpdateMediaMetadataMutation();
  const [sortBy, setSortBy] = useState<MediaSortBy>("createdAt");
  const [sortOrder, setSortOrder] = useState<MediaSortOrder>("desc");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const {
    data: mediaUsage,
    isLoading: isLoadingUsage,
    isFetching: isFetchingUsage,
    isError: isUsageError,
    error: usageError,
    refetch: refetchUsage,
  } = useGetMediaUsageQuery(selectedMedia?._id ?? "", {
    skip: !selectedMedia,
  });

  const [deleteMedia, { isLoading: isDeletingMedia }] =
    useDeleteMediaMutation();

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
      folder,
      search,
      sortBy,
      sortOrder,
      ...(resourceType !== "all" ? { resourceType } : {}),
      ...(dateFrom ? { dateFrom } : {}),
      ...(dateTo ? { dateTo } : {}),
    });

  const [syncMedia, { isLoading: isSyncing }] = useSyncMediaMutation();
  const [createUploadSignature] = useCreateMediaUploadSignatureMutation();
  const [confirmMediaUpload] = useConfirmMediaUploadMutation();

  const media = data?.media ?? [];
  const totalPages = data?.pagination.totalPages ?? 0;
  const total = data?.pagination.total ?? 0;
  async function handleSaveMetadata(
    mediaId: string,
    input: {
      displayName: string;
      altText: string;
      tags: string[];
    },
  ) {
    try {
      await updateMediaMetadata({
        mediaId,
        ...input,
      }).unwrap();

      toast.success("Media metadata updated successfully.");
      await refetch();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }
  async function handleDeleteMedia(mediaId: string) {
    try {
      const result = await deleteMedia(mediaId).unwrap();

      toast.success(result.message || "Media asset deleted successfully.");

      setIsImageEditorOpen(false);
      setSelectedMedia(null);

      await refetch();
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }
  async function handleSaveEditedImage(file: File) {
    if (!selectedMedia || selectedMedia.resourceType !== "image") {
      throw new Error("Please select an image to edit.");
    }

    try {
      const signatureResponse = await createUploadSignature({
        resourceType: "image",
        folder: selectedMedia.folder,
      }).unwrap();

      const signature = signatureResponse.signature;
      const formData = new FormData();

      formData.append("file", file);
      formData.append("api_key", signature.apiKey);
      formData.append("timestamp", String(signature.timestamp));
      formData.append("signature", signature.signature);
      formData.append("asset_folder", signature.folder);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      const uploadResult = (await response.json()) as CloudinaryUploadResponse;

      if (!response.ok) {
        throw new Error(
          uploadResult.error?.message || "Edited image upload failed.",
        );
      }

      if (
        !uploadResult.asset_id ||
        !uploadResult.public_id ||
        uploadResult.resource_type !== "image"
      ) {
        throw new Error("Invalid Cloudinary response.");
      }

      await confirmMediaUpload({
        assetId: uploadResult.asset_id,
        publicId: uploadResult.public_id,
        resourceType: "image",
        folder: signature.folder,
      }).unwrap();

      toast.success("Edited image saved as a new asset.");
      setIsImageEditorOpen(false);
      setSelectedMedia(null);

      try {
        await refetch();
      } catch {
        toast.error("Image saved, but the library could not refresh.");
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  }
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

    const destinationFolder = createNewFolder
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
      return;
    }

    setIsUploading(true);
    setUploadProgress({ completed: 0, total: selectedFiles.length });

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

          const signatureResponse = await createUploadSignature({
            resourceType: uploadType,
            folder: destinationFolder,
          }).unwrap();

          const signature = signatureResponse.signature;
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
        setFolder("all");
        setDateFrom("");
        setDateTo("");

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

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleTypeChange(value: MediaResourceType | "all") {
    setResourceType(value);
    setPage(1);
  }

  function handleSelectFiles(event: ChangeEvent<HTMLInputElement>) {
    setSelectedFiles(Array.from(event.target.files ?? []));
  }

  function handleClearFiles() {
    setSelectedFiles([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleFilterChange<T>(setter: (value: T) => void, value: T) {
    setter(value);
    setPage(1);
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
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploadOpen ? "Close Upload" : "Upload Files"}
          </button>

          <button
            type="button"
            onClick={handleSync}
            disabled={isSyncing || isUploading}
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSyncing ? "Syncing assets..." : "Sync Cloudinary"}
          </button>
        </div>
      </header>

      {isUploadOpen && (
        <MediaUploadPanel
          fileInputRef={fileInputRef}
          selectedFiles={selectedFiles}
          isUploading={isUploading}
          uploadProgress={uploadProgress}
          selectedFolder={selectedFolder}
          setSelectedFolder={setSelectedFolder}
          newFolderName={newFolderName}
          setNewFolderName={setNewFolderName}
          createNewFolder={createNewFolder}
          setCreateNewFolder={setCreateNewFolder}
          onSelectFiles={handleSelectFiles}
          onUpload={handleUpload}
          onClearFiles={handleClearFiles}
        />
      )}

      <MediaFilterBar
        searchInput={searchInput}
        setSearchInput={setSearchInput}
        onSearch={handleSearch}
        search={search}
        resourceType={resourceType}
        onTypeChange={handleTypeChange}
        folder={folder}
        onFolderChange={(value) => handleFilterChange(setFolder, value)}
        sortBy={sortBy}
        onSortByChange={(value) => handleFilterChange(setSortBy, value)}
        sortOrder={sortOrder}
        onSortOrderChange={(value) => handleFilterChange(setSortOrder, value)}
        dateFrom={dateFrom}
        onDateFromChange={(value) => handleFilterChange(setDateFrom, value)}
        dateTo={dateTo}
        onDateToChange={(value) => handleFilterChange(setDateTo, value)}
        total={total}
        isFetching={isFetching}
      />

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
            Cloudinary or clear your filters.
          </p>

          <button
            type="button"
            onClick={() => {
              setPage(1);
              setSearch("");
              setSearchInput("");
              setResourceType("all");
              setFolder("all");
              setSortBy("createdAt");
              setSortOrder("desc");
              setDateFrom("");
              setDateTo("");
            }}
            className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Clear filters
          </button>
        </div>
      )}

      {!isLoading && !isError && media.length > 0 && (
        <>
          <MediaGrid media={media} onSelect={setSelectedMedia} />

          <MediaPagination
            page={page}
            totalPages={totalPages}
            total={total}
            isFetching={isFetching}
            onPageChange={setPage}
          />
        </>
      )}

      {selectedMedia && (
        <MediaPreviewModal
          key={selectedMedia._id}
          media={selectedMedia}
          onClose={() => setSelectedMedia(null)}
          onSaveMetadata={handleSaveMetadata}
          isSavingMetadata={isSavingMetadata}
          onEditImage={() => setIsImageEditorOpen(true)}
          usage={mediaUsage}
          isLoadingUsage={isLoadingUsage}
          isFetchingUsage={isFetchingUsage}
          isUsageError={isUsageError}
          usageErrorMessage={isUsageError ? getErrorMessage(usageError) : ""}
          onRetryUsage={() => {
            void refetchUsage();
          }}
          onDeleteMedia={handleDeleteMedia}
          isDeletingMedia={isDeletingMedia}
        />
      )}

      {isImageEditorOpen && selectedMedia?.resourceType === "image" && (
        <ImageEditorModal
          imageUrl={selectedMedia.secureUrl}
          originalFilename={selectedMedia.originalFilename}
          isSaving={isUploading}
          onClose={() => setIsImageEditorOpen(false)}
          onSave={handleSaveEditedImage}
        />
      )}
    </section>
  );
}
