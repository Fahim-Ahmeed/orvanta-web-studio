"use client";

import type {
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
  const navigation = value.navigation;
  const footer = value.footer;
  const homepageSlug = value.homepageSlug || "hero";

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
            <input
              value={navigation.logoUrl}
              onChange={(event) =>
                updateNavigation({ logoUrl: event.target.value })
              }
              maxLength={2048}
              placeholder="https://example.com/logo.png"
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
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
    </div>
  );
}
