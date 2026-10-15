"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import FormField from "@/components/form/FormField";
import MediaPicker from "../../media/components/shared/MediaPicker";
import type { MediaItem } from "../../media/types/media.types";

import {
  useCreateAboutMutation,
  useGetAdminAboutQuery,
  useUpdateAboutMutation,
} from "../api/aboutApi";

import type { AboutInput, AboutProfile } from "../types/about.types";

const initialForm: AboutInput = {
  companyName: "",
  tagline: "",
  introduction: "",
  mission: "",
  vision: "",
  values: [],
  logoAssetId: "",
  coverImageAssetId: "",
  status: "draft",
};

type MediaTarget = "logo" | "cover";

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

function toAboutInput(profile: AboutProfile): AboutInput {
  return {
    companyName: profile.companyName,
    tagline: profile.tagline ?? "",
    introduction: profile.introduction,
    mission: profile.mission ?? "",
    vision: profile.vision ?? "",
    values: profile.values ?? [],
    logoAssetId: profile.logoAssetId ?? "",
    coverImageAssetId: profile.coverImageAssetId ?? "",
    status: profile.status,
  };
}

export default function AboutPageContent() {
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAdminAboutQuery();

  const [previousProfileKey, setPreviousProfileKey] = useState<string | null>(
    null,
  );
  const [createAbout, { isLoading: isCreating }] = useCreateAboutMutation();

  const [updateAbout, { isLoading: isUpdating }] = useUpdateAboutMutation();

  const [form, setForm] = useState<AboutInput>(initialForm);
  const [pickerTarget, setPickerTarget] = useState<MediaTarget | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedLogo, setSelectedLogo] = useState<MediaItem | null>(null);

  const [selectedCover, setSelectedCover] = useState<MediaItem | null>(null);

  const isSaving = isCreating || isUpdating;
  const errorMessage = getErrorMessage(error);
  const profile = data?.about ?? null;
  const showForm = !profile || isEditing;
  const profileKey = profile ? `${profile._id}:${profile.updatedAt}` : "new";

  if (profileKey !== previousProfileKey) {
    setPreviousProfileKey(profileKey);
    setForm(profile ? toAboutInput(profile) : initialForm);
    setSelectedLogo(null);
    setSelectedCover(null);
  }

  function updateField<K extends keyof AboutInput>(
    field: K,
    value: AboutInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleMediaSelect(media: MediaItem) {
    if (pickerTarget === "logo") {
      setSelectedLogo(media);
      updateField("logoAssetId", media.assetId);
    }

    if (pickerTarget === "cover") {
      setSelectedCover(media);
      updateField("coverImageAssetId", media.assetId);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      if (profile) {
        await updateAbout(form).unwrap();
        toast.success("Company profile updated successfully.");
      } else {
        await createAbout(form).unwrap();
        toast.success("Company profile created successfully.");
      }

      await refetch();
      setIsEditing(false);
    } catch (saveError: unknown) {
      toast.error(getErrorMessage(saveError));
    }
  }
  if (isLoading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8">
        <p role="status" className="text-sm text-slate-500">
          Loading company profile...
        </p>
      </section>
    );
  }

  if (isError) {
    return (
      <section
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
        role="alert"
      >
        <p className="text-sm text-red-700">{errorMessage}</p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700"
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            About &amp; Company Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your company information, identity, mission and vision.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-sm font-semibold ${
              profile?.status === "published"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {profile ? profile.status : "Not created"}
          </span>

          {profile && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit profile
            </button>
          )}
        </div>
      </header>
      {profile && !isEditing && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Company profile</p>

              <h2 className="mt-1 text-xl font-semibold text-slate-900">
                {profile.companyName}
              </h2>

              {profile.tagline && (
                <p className="mt-1 text-sm text-slate-600">{profile.tagline}</p>
              )}
            </div>

            <span
              className={`w-fit rounded-full px-3 py-1.5 text-sm font-semibold ${
                profile.status === "published"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {profile.status === "published" ? "Published" : "Draft"}
            </span>
          </div>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Mission
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {profile.mission || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Vision
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {profile.vision || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Last updated
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {new Date(profile.updatedAt).toLocaleString()}
              </p>
            </div>
          </div>
        </section>
      )}
      {showForm && (
        <form onSubmit={handleSave} className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Company information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Enter the main information visitors should know about your
              company.
            </p>

            <div className="mt-6 grid gap-5">
              <FormField
                id="companyName"
                label="Company name"
                value={form.companyName}
                onChange={(event) =>
                  updateField("companyName", event.target.value)
                }
                required
                maxLength={150}
                disabled={isSaving}
                placeholder="Enter company name"
              />

              <FormField
                id="tagline"
                label="Tagline"
                value={form.tagline}
                onChange={(event) => updateField("tagline", event.target.value)}
                maxLength={200}
                disabled={isSaving}
                placeholder="A short statement about your company"
              />

              <FormField
                as="textarea"
                id="introduction"
                label="Company introduction"
                value={form.introduction}
                onChange={(event) =>
                  updateField("introduction", event.target.value)
                }
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                disabled={isSaving}
                placeholder="Describe your company, its background and purpose."
              />

              <div className="grid gap-5 md:grid-cols-2">
                <FormField
                  as="textarea"
                  id="mission"
                  label="Mission"
                  value={form.mission}
                  onChange={(event) =>
                    updateField("mission", event.target.value)
                  }
                  maxLength={3000}
                  rows={5}
                  disabled={isSaving}
                  placeholder="What does your company aim to achieve?"
                />

                <FormField
                  as="textarea"
                  id="vision"
                  label="Vision"
                  value={form.vision}
                  onChange={(event) =>
                    updateField("vision", event.target.value)
                  }
                  maxLength={3000}
                  rows={5}
                  disabled={isSaving}
                  placeholder="What future does your company want to create?"
                />
              </div>

              <FormField
                as="textarea"
                id="values"
                label="Company values"
                value={form.values.join("\n")}
                onChange={(event) =>
                  updateField(
                    "values",
                    event.target.value
                      .split("\n")
                      .map((value) => value.trim())
                      .filter(Boolean),
                  )
                }
                rows={4}
                disabled={isSaving}
                hint="Enter one value per line, with a maximum of 20 values and 200 characters per value."
                placeholder={"Integrity\nInnovation\nCustomer focus"}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Brand media
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Choose existing images from the Media Library.
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-800">Company logo</h3>

                {selectedLogo || profile?.logoMedia ? (
                  <div className="mt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        selectedLogo?.secureUrl ??
                        profile?.logoMedia?.secureUrl ??
                        ""
                      }
                      alt={
                        selectedLogo?.altText ||
                        profile?.logoMedia?.altText ||
                        selectedLogo?.displayName ||
                        profile?.logoMedia?.displayName ||
                        "Company logo"
                      }
                      className="h-24 max-w-full object-contain"
                    />
                    <p className="mt-2 break-all text-xs text-slate-500">
                      Asset ID:{" "}
                      {selectedLogo?.assetId ?? profile?.logoMedia?.assetId}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 break-all text-sm text-slate-500">
                    {form.logoAssetId
                      ? `Saved asset ID: ${form.logoAssetId}`
                      : "No logo selected."}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setPickerTarget("logo")}
                  disabled={isSaving}
                  className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  Choose logo
                </button>

                {form.logoAssetId && (
                  <button
                    type="button"
                    onClick={() => {
                      updateField("logoAssetId", "");
                      setSelectedLogo(null);
                    }}
                    disabled={isSaving}
                    className="ml-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-800">Cover image</h3>

                {selectedCover || profile?.coverImageMedia ? (
                  <div className="mt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        selectedCover?.secureUrl ??
                        profile?.coverImageMedia?.secureUrl ??
                        ""
                      }
                      alt={
                        selectedCover?.altText ||
                        profile?.coverImageMedia?.altText ||
                        selectedCover?.displayName ||
                        profile?.coverImageMedia?.displayName ||
                        "Company cover image"
                      }
                      className="aspect-video w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 break-all text-xs text-slate-500">
                      Asset ID:{" "}
                      {selectedCover?.assetId ??
                        profile?.coverImageMedia?.assetId}
                    </p>
                  </div>
                ) : (
                  <p className="mt-3 break-all text-sm text-slate-500">
                    {form.coverImageAssetId
                      ? `Saved asset ID: ${form.coverImageAssetId}`
                      : "No cover image selected."}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setPickerTarget("cover")}
                  disabled={isSaving}
                  className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                >
                  Choose cover image
                </button>

                {form.coverImageAssetId && (
                  <button
                    type="button"
                    onClick={() => {
                      updateField("coverImageAssetId", "");
                      setSelectedCover(null);
                    }}
                    disabled={isSaving}
                    className="ml-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-semibold text-slate-900">Publishing</h2>

            <div className="mt-5 max-w-sm">
              <FormField
                as="select"
                id="status"
                label="Profile status"
                value={form.status}
                onChange={(event) =>
                  updateField(
                    "status",
                    event.target.value as AboutInput["status"],
                  )
                }
                disabled={isSaving}
              >
                <option value="draft">Draft — keep unpublished</option>
                <option value="published">Published — make public</option>
              </FormField>
            </div>

            <p className="mt-3 text-sm text-slate-500">
              Published profiles can be returned by the public About endpoint.
              Review your information before publishing.
            </p>
          </section>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => {
                setForm(profile ? toAboutInput(profile) : initialForm);
                setSelectedLogo(null);
                setSelectedCover(null);
              }}
              disabled={isSaving || isFetching}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Reset changes
            </button>

            <button
              type="submit"
              disabled={isSaving || isFetching}
              className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : profile
                  ? "Save company profile"
                  : "Create company profile"}
            </button>
          </div>
        </form>
      )}
      <MediaPicker
        isOpen={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={handleMediaSelect}
        resourceType="image"
        title={
          pickerTarget === "logo"
            ? "Choose Company Logo"
            : "Choose Company Cover Image"
        }
      />
    </section>
  );
}
