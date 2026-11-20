"use client";

import type {
  ContactWidgetItem,
  ContactWidgetSettings,
  FooterColumn,
  SiteLink,
  SiteSettings,
} from "../api/designSettingsApi";
import {
  useGetPagesQuery,
  useGetPageByIdQuery,
  type Page,
  type PageSection,
} from "@/features/pages/api/pagesApi";
import { useState } from "react";
import MediaPicker from "@/features/media/components/shared/MediaPicker";
import type { MediaItem } from "@/features/media/types/media.types";
interface SiteSettingsEditorProps {
  value: SiteSettings;
  onChange: (value: SiteSettings) => void;
}

function createId() {
  return `link-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function updateLink(
  links: SiteLink[],
  id: string,
  patch: Partial<SiteLink>,
): SiteLink[] {
  return links.map((link) => (link.id === id ? { ...link, ...patch } : link));
}
const CONTACT_CHANNELS: {
  type: ContactWidgetItem["type"];
  label: string;
}[] = [
  { type: "whatsapp", label: "WhatsApp" },
  { type: "phone", label: "Call us" },
  { type: "email", label: "Email" },
  { type: "messenger", label: "Messenger" },
  { type: "custom", label: "Contact" },
];

function updateContactItem(
  items: ContactWidgetItem[],
  id: string,
  patch: Partial<ContactWidgetItem>,
): ContactWidgetItem[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

function createDefaultContactItems(): ContactWidgetItem[] {
  return CONTACT_CHANNELS.map((channel, index) => ({
    id: channel.type,
    type: channel.type,
    label: channel.label,
    target: "",
    visible: true,
    displayOrder: index,
  }));
}
function LinkEditor({
  title,
  links,
  onChange,
  publishedPages,
  homepageSlug,
}: {
  title: string;
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
  publishedPages: Page[];
  homepageSlug: string;
}) {
  function addLink() {
    onChange([
      ...links,
      {
        id: createId(),
        label: "New link",
        icon: "",
        type: "page",
        target: "home",
        visible: true,
        displayOrder: links.length,
        openInNewTab: false,
      },
    ]);
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-medium">{title}</h4>

        <button
          type="button"
          onClick={addLink}
          className="rounded-lg border border-border px-3 py-2 text-sm"
        >
          Add link
        </button>
      </div>

      {links.map((link, index) => {
        const selectedSlug = link.pageSlug || homepageSlug;
        const selectedPage = publishedPages.find(
          (page) => page.slug === selectedSlug,
        );

        return (
          <LinkEditorRow
            key={link.id}
            link={link}
            index={index}
            links={links}
            onChange={onChange}
            publishedPages={publishedPages}
            homepageSlug={homepageSlug}
            selectedPage={selectedPage}
          />
        );
      })}
    </div>
  );
}

function LinkEditorRow({
  link,
  index,
  links,
  onChange,
  publishedPages,
  homepageSlug,
  selectedPage,
}: {
  link: SiteLink;
  index: number;
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
  publishedPages: Page[];
  homepageSlug: string;
  selectedPage?: Page;
}) {
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const {
    data: pageResponse,
    isLoading: sectionsLoading,
    isError: sectionsError,
  } = useGetPageByIdQuery(selectedPage?._id ?? "", {
    skip: link.type !== "section" || !selectedPage,
  });

  const sections: PageSection[] = (
    pageResponse?.data?.publishedSnapshot?.sections ?? []
  )
    .filter((section) => section.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  function patch(patchValue: Partial<SiteLink>) {
    onChange(updateLink(links, link.id, patchValue));
  }

  const currentSectionExists = sections.some(
    (section) => section.id === link.target,
  );

  return (
    <div className="grid gap-3 rounded-lg border border-border p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span>Label</span>
          <input
            value={link.label}
            onChange={(event) => patch({ label: event.target.value })}
            maxLength={80}
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        </label>

        <label className="grid gap-1 text-sm">
          <span>Link type</span>
          <select
            value={link.type}
            onChange={(event) => {
              const type = event.target.value as SiteLink["type"];

              patch({
                type,
                target:
                  type === "section"
                    ? ""
                    : type === "page"
                      ? "home"
                      : "https://example.com",
                pageSlug: type === "section" ? "" : undefined,
                openInNewTab: type === "external",
              });
            }}
            className="rounded-lg border border-border bg-background px-3 py-2"
          >
            <option value="section">Page section</option>
            <option value="page">Internal page</option>
            <option value="external">External URL</option>
          </select>
        </label>
      </div>
      <div className="grid gap-3 rounded-lg border border-border p-3">
        <label className="grid gap-1 text-sm">
          <span>Built-in icon name (optional)</span>
          <input
            value={link.icon ?? ""}
            onChange={(event) => patch({ icon: event.target.value })}
            maxLength={40}
            placeholder="e.g. home, briefcase, mail"
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
          <span className="text-xs text-muted">
            Enter an icon name. The customer navbar renderer will be configured
            separately.
          </span>
        </label>

        <div className="grid gap-2 text-sm">
          <span>Custom icon image (optional)</span>

          {link.iconUrl ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={link.iconUrl}
                alt={`${link.label || "Navigation"} icon preview`}
                className="h-10 w-10 rounded-md border border-border object-contain p-1"
              />

              <button
                type="button"
                onClick={() => setIsIconPickerOpen(true)}
                className="rounded-lg border border-border px-3 py-2"
              >
                Change icon
              </button>

              <button
                type="button"
                onClick={() => patch({ iconUrl: "" })}
                className="rounded-lg border border-border px-3 py-2 text-red-600"
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsIconPickerOpen(true)}
              className="justify-self-start rounded-lg border border-border px-3 py-2"
            >
              Choose from Media Library
            </button>
          )}

          <MediaPicker
            isOpen={isIconPickerOpen}
            onClose={() => setIsIconPickerOpen(false)}
            onSelect={(media: MediaItem) => {
              patch({ iconUrl: media.secureUrl });
              setIsIconPickerOpen(false);
            }}
            resourceType="image"
            title={`Choose icon for ${link.label || "navigation link"}`}
          />
        </div>
      </div>
      {link.type === "section" ? (
        <>
          <label className="grid gap-1 text-sm">
            <span>Section belongs to</span>
            <select
              value={link.pageSlug || ""}
              onChange={(event) => {
                patch({
                  pageSlug: event.target.value,
                  target: "",
                });
              }}
              className="rounded-lg border border-border bg-background px-3 py-2"
            >
              <option value="">Homepage (/{homepageSlug})</option>

              {publishedPages
                .filter((page) => page.slug !== homepageSlug)
                .map((page) => (
                  <option key={page._id} value={page.slug}>
                    {page.title} (/{page.slug})
                  </option>
                ))}
            </select>
          </label>

          <label className="grid gap-1 text-sm">
            <span>Published section</span>
            <select
              value={link.target}
              onChange={(event) => patch({ target: event.target.value })}
              disabled={
                sectionsLoading ||
                sectionsError ||
                !selectedPage ||
                sections.length === 0
              }
              className="rounded-lg border border-border bg-background px-3 py-2 disabled:opacity-60"
            >
              <option value="">
                {sectionsLoading ? "Loading sections..." : "Select a section"}
              </option>

              {!currentSectionExists && link.target ? (
                <option value={link.target}>
                  Current section: {link.target}
                </option>
              ) : null}

              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.type} — {section.id}
                </option>
              ))}
            </select>

            {sectionsError ? (
              <span className="text-red-600">
                Could not load page sections. Please try again.
              </span>
            ) : null}

            {!selectedPage ? (
              <span className="text-amber-600">
                This page is not in the published pages list. Select a published
                page.
              </span>
            ) : null}

            {selectedPage && !sectionsLoading && sections.length === 0 ? (
              <span className="text-muted">
                This published page has no enabled sections.
              </span>
            ) : null}
          </label>
        </>
      ) : (
        <label className="grid gap-1 text-sm">
          <span>{link.type === "page" ? "Page slug" : "URL"}</span>
          <input
            value={link.target}
            onChange={(event) => patch({ target: event.target.value })}
            maxLength={2048}
            placeholder={link.type === "page" ? "about" : "https://example.com"}
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={link.visible}
            onChange={(event) => patch({ visible: event.target.checked })}
          />
          Visible
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={link.openInNewTab}
            onChange={(event) => patch({ openInNewTab: event.target.checked })}
          />
          Open in new tab
        </label>

        <label className="flex items-center gap-2">
          <span>Order</span>
          <input
            type="number"
            min={0}
            max={1000}
            value={link.displayOrder}
            onChange={(event) =>
              patch({ displayOrder: Number(event.target.value) })
            }
            className="w-20 rounded-lg border border-border bg-background px-2 py-1"
          />
        </label>

        <button
          type="button"
          onClick={() => onChange(links.filter((item) => item.id !== link.id))}
          className="ml-auto text-sm text-red-600"
        >
          Remove
        </button>
      </div>

      <span className="text-xs text-muted">Link {index + 1}</span>
    </div>
  );
}

export default function SiteSettingsEditor({
  value,
  onChange,
}: SiteSettingsEditorProps) {
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const [isFaviconPickerOpen, setIsFaviconPickerOpen] = useState(false);
  const navigation = value.navigation;
  const footer = value.footer;
  const homepageSlug = value.homepageSlug || "hero";

  const contactWidget: ContactWidgetSettings = {
    enabled: value.contactWidget?.enabled ?? true,
    title: value.contactWidget?.title ?? "Contact us",
    style: value.contactWidget?.style ?? "expand",
    scope: value.contactWidget?.scope ?? "all",
    position: value.contactWidget?.position ?? "bottom-right",
    items: value.contactWidget?.items?.length
      ? value.contactWidget.items
      : createDefaultContactItems(),
  };

  function updateContactWidget(patch: Partial<ContactWidgetSettings>) {
    onChange({
      ...value,
      contactWidget: {
        ...contactWidget,
        ...patch,
      },
    });
  }

  function updateContactItemField(
    id: string,
    patch: Partial<ContactWidgetItem>,
  ) {
    updateContactWidget({
      items: updateContactItem(contactWidget.items, id, patch),
    });
  }
  const {
    data: pagesResponse,
    isLoading: pagesLoading,
    isError: pagesError,
  } = useGetPagesQuery({
    page: 1,
    limit: 100,
    status: "published",
  });

  const publishedPages = pagesResponse?.items ?? [];

  function updateHomepageSlug(slug: string) {
    onChange({
      ...value,
      homepageSlug: slug,
    });
  }

  function updateNavigation(patch: Partial<SiteSettings["navigation"]>) {
    onChange({
      ...value,
      navigation: { ...navigation, ...patch },
    });
  }

  function updateFooter(patch: Partial<SiteSettings["footer"]>) {
    onChange({
      ...value,
      footer: { ...footer, ...patch },
    });
  }

  function updateColumn(id: string, patch: Partial<FooterColumn>) {
    updateFooter({
      columns: footer.columns.map((column) =>
        column.id === id ? { ...column, ...patch } : column,
      ),
    });
  }

  function addColumn() {
    updateFooter({
      columns: [
        ...footer.columns,
        {
          id: createId(),
          title: "New column",
          links: [],
          displayOrder: footer.columns.length,
          visible: true,
        },
      ],
    });
  }

  const currentHomepageExists = publishedPages.some(
    (page) => page.slug === homepageSlug,
  );

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 rounded-xl border border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Homepage settings</h2>
          <p className="mt-1 text-sm text-muted">
            Select which published page should appear at the root URL (/). The
            page keeps its original slug for direct access.
          </p>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="font-medium">Homepage page</span>

          <select
            value={homepageSlug}
            onChange={(event) => updateHomepageSlug(event.target.value)}
            disabled={pagesLoading || pagesError || publishedPages.length === 0}
            className="rounded-lg border border-border bg-background px-3 py-2 disabled:opacity-60"
          >
            {!currentHomepageExists && homepageSlug ? (
              <option value={homepageSlug}>
                Current setting: {homepageSlug}
              </option>
            ) : null}

            {publishedPages.map((page) => (
              <option key={page._id} value={page.slug}>
                {page.title} (/{page.slug})
              </option>
            ))}
          </select>

          {pagesLoading ? (
            <span className="text-muted">Loading published pages...</span>
          ) : null}

          {pagesError ? (
            <span className="text-red-600">
              Could not load published pages. Check the pages API and try again.
            </span>
          ) : null}

          {!pagesLoading && !pagesError && publishedPages.length === 0 ? (
            <span className="text-muted">
              No published pages found. Publish a page before selecting it as
              the homepage.
            </span>
          ) : null}

          {!currentHomepageExists && !pagesLoading && !pagesError ? (
            <span className="text-amber-600">
              The current homepage slug is not in the published pages list.
              Select a published page before publishing these settings.
            </span>
          ) : null}
        </label>
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Website favicon</h2>
          <p className="mt-1 text-sm text-muted">
            Choose the small icon displayed in the browser tab and bookmarks.
            Use a square image for the best result.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {value.faviconUrl ? (
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={value.faviconUrl}
                alt="Website favicon preview"
                className="h-12 w-12 rounded-lg border border-border bg-background object-contain p-1"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setIsFaviconPickerOpen(true)}
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                >
                  Change favicon
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ ...value, faviconUrl: "" })}
                  className="rounded-lg border border-border px-3 py-2 text-sm text-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsFaviconPickerOpen(true)}
              className="rounded-lg border border-border px-3 py-2 text-sm"
            >
              Choose favicon from Media Library
            </button>
          )}
        </div>

        <MediaPicker
          isOpen={isFaviconPickerOpen}
          onClose={() => setIsFaviconPickerOpen(false)}
          resourceType="image"
          title="Choose website favicon"
          onSelect={(media: MediaItem) => {
            onChange({ ...value, faviconUrl: media.secureUrl });
            setIsFaviconPickerOpen(false);
          }}
        />

        <p className="text-xs text-muted">
          Save the settings draft and publish Design Settings to apply the
          favicon to the customer website.
        </p>
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Navbar settings</h2>
          <p className="mt-1 text-sm text-muted">
            Configure your brand and navigation links.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={navigation.visible}
            onChange={(event) =>
              updateNavigation({ visible: event.target.checked })
            }
          />
          Show navbar
        </label>
        <label className="grid gap-2 text-sm">
          <span>Brand tagline (optional)</span>
          <input
            value={navigation.tagline ?? ""}
            onChange={(event) =>
              updateNavigation({ tagline: event.target.value })
            }
            maxLength={120}
            placeholder="Simplifying Technology"
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
          <span className="text-xs text-muted">
            Leave blank to hide the tagline on the website.
          </span>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span>Brand name</span>
            <input
              value={navigation.brandName}
              onChange={(event) =>
                updateNavigation({ brandName: event.target.value })
              }
              maxLength={100}
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span>Logo URL (optional)</span>
            <div className="grid gap-2 text-sm">
              <span>Navbar logo (optional)</span>

              {navigation.logoUrl ? (
                <div className="flex items-center gap-3 rounded-lg border border-border p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={navigation.logoUrl}
                    alt={`${navigation.brandName || "Brand"} logo preview`}
                    className="h-12 max-w-40 object-contain"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setIsLogoPickerOpen(true)}
                      className="rounded-lg border border-border px-3 py-2"
                    >
                      Change logo
                    </button>

                    <button
                      type="button"
                      onClick={() => updateNavigation({ logoUrl: "" })}
                      className="rounded-lg border border-border px-3 py-2 text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsLogoPickerOpen(true)}
                  className="justify-self-start rounded-lg border border-border px-3 py-2"
                >
                  Choose from Media Library
                </button>
              )}

              <MediaPicker
                isOpen={isLogoPickerOpen}
                onClose={() => setIsLogoPickerOpen(false)}
                resourceType="image"
                title="Choose navbar logo"
                onSelect={(media: MediaItem) => {
                  updateNavigation({ logoUrl: media.secureUrl });
                  setIsLogoPickerOpen(false);
                }}
              />
            </div>
          </label>
        </div>

        <LinkEditor
          publishedPages={publishedPages}
          homepageSlug={homepageSlug}
          title="Navigation links"
          links={navigation.items}
          onChange={(items) => updateNavigation({ items })}
        />
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Footer settings</h2>
          <p className="mt-1 text-sm text-muted">
            Configure footer content, columns and social links.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={footer.visible}
            onChange={(event) =>
              updateFooter({ visible: event.target.checked })
            }
          />
          Show footer
        </label>

        <label className="grid gap-2 text-sm">
          <span>Footer description</span>
          <textarea
            value={footer.description}
            onChange={(event) =>
              updateFooter({ description: event.target.value })
            }
            maxLength={1000}
            rows={3}
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        </label>

        <label className="grid gap-2 text-sm">
          <span>Copyright text</span>
          <input
            value={footer.copyrightText}
            onChange={(event) =>
              updateFooter({ copyrightText: event.target.value })
            }
            maxLength={200}
            className="rounded-lg border border-border bg-background px-3 py-2"
          />
        </label>

        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <h4 className="font-medium">Footer columns</h4>
            <button
              type="button"
              onClick={addColumn}
              disabled={footer.columns.length >= 10}
              className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-50"
            >
              Add column
            </button>
          </div>

          {footer.columns.map((column, index) => (
            <div
              key={column.id}
              className="grid gap-4 rounded-lg border border-border p-4"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-sm">
                  <span>Column title</span>
                  <input
                    value={column.title}
                    onChange={(event) =>
                      updateColumn(column.id, { title: event.target.value })
                    }
                    maxLength={100}
                    className="rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={column.visible}
                    onChange={(event) =>
                      updateColumn(column.id, {
                        visible: event.target.checked,
                      })
                    }
                  />
                  Visible
                </label>
              </div>

              <label className="grid gap-1 text-sm">
                <span>Display order</span>
                <input
                  type="number"
                  min={0}
                  max={1000}
                  value={column.displayOrder}
                  onChange={(event) =>
                    updateColumn(column.id, {
                      displayOrder: Number(event.target.value),
                    })
                  }
                  className="w-28 rounded-lg border border-border bg-background px-3 py-2"
                />
              </label>

              <LinkEditor
                publishedPages={publishedPages}
                homepageSlug={homepageSlug}
                title={`${column.title || `Column ${index + 1}`} links`}
                links={column.links}
                onChange={(links) => updateColumn(column.id, { links })}
              />

              <button
                type="button"
                onClick={() =>
                  updateFooter({
                    columns: footer.columns.filter(
                      (item) => item.id !== column.id,
                    ),
                  })
                }
                className="justify-self-start text-sm text-red-600"
              >
                Remove column
              </button>
            </div>
          ))}
        </div>

        <LinkEditor
          publishedPages={publishedPages}
          homepageSlug={homepageSlug}
          title="Social links"
          links={footer.socialLinks}
          onChange={(socialLinks) => updateFooter({ socialLinks })}
        />
      </section>

      <section className="grid gap-4 rounded-xl border border-border p-5">
        <div>
          <h2 className="text-lg font-semibold">Floating Contact Widget</h2>
          <p className="mt-1 text-sm text-muted">
            Configure the floating contact button shown on public pages.
          </p>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={contactWidget.enabled}
            onChange={(event) =>
              updateContactWidget({ enabled: event.target.checked })
            }
          />
          Enable floating contact widget
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span>Widget title</span>
            <input
              value={contactWidget.title}
              onChange={(event) =>
                updateContactWidget({ title: event.target.value })
              }
              maxLength={80}
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
          </label>

          <label className="grid gap-2 text-sm">
            <span>Floating button position</span>
            <select
              value={contactWidget.position}
              onChange={(event) =>
                updateContactWidget({
                  position: event.target
                    .value as ContactWidgetSettings["position"],
                })
              }
              className="rounded-lg border border-border bg-background px-3 py-2"
            >
              <option value="bottom-right">Bottom right</option>
              <option value="bottom-left">Bottom left</option>
            </select>
          </label>
        </div>

        <div className="grid gap-4">
          <h3 className="font-medium">Contact channels</h3>

          {contactWidget.items
            .slice()
            .sort((a, b) => a.displayOrder - b.displayOrder)
            .map((item) => (
              <div
                key={item.id}
                className="grid gap-3 rounded-lg border border-border p-4"
              >
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    <span>Channel</span>
                    <input
                      value={item.type}
                      readOnly
                      className="rounded-lg border border-border bg-background px-3 py-2"
                    />
                  </label>

                  <label className="grid gap-1 text-sm">
                    <span>Display label</span>
                    <input
                      value={item.label}
                      onChange={(event) =>
                        updateContactItemField(item.id, {
                          label: event.target.value,
                        })
                      }
                      maxLength={80}
                      className="rounded-lg border border-border bg-background px-3 py-2"
                    />
                  </label>
                </div>

                <label className="grid gap-1 text-sm">
                  <span>
                    {item.type === "whatsapp"
                      ? "WhatsApp phone number or URL"
                      : item.type === "phone"
                        ? "Phone number"
                        : item.type === "email"
                          ? "Email address"
                          : "Contact URL"}
                  </span>
                  <input
                    value={item.target}
                    onChange={(event) =>
                      updateContactItemField(item.id, {
                        target: event.target.value,
                      })
                    }
                    maxLength={2048}
                    placeholder={
                      item.type === "whatsapp"
                        ? "8801XXXXXXXXX"
                        : item.type === "phone"
                          ? "+8801XXXXXXXXX"
                          : item.type === "email"
                            ? "hello@example.com"
                            : "https://example.com/contact"
                    }
                    className="rounded-lg border border-border bg-background px-3 py-2"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={item.visible}
                      onChange={(event) =>
                        updateContactItemField(item.id, {
                          visible: event.target.checked,
                        })
                      }
                    />
                    Visible
                  </label>

                  <label className="flex items-center gap-2">
                    <span>Display order</span>
                    <input
                      type="number"
                      min={0}
                      max={1000}
                      value={item.displayOrder}
                      onChange={(event) =>
                        updateContactItemField(item.id, {
                          displayOrder: Math.max(
                            0,
                            Math.min(1000, Number(event.target.value) || 0),
                          ),
                        })
                      }
                      className="w-24 rounded-lg border border-border bg-background px-2 py-1"
                    />
                  </label>
                </div>
              </div>
            ))}
        </div>

        <p className="text-xs text-muted">
          Changes are applied to the current settings draft. Publish the design
          settings to make them visible on the customer website.
        </p>
      </section>
    </div>
  );
}
