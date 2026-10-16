"use client";

import type {
  FooterColumn,
  SiteLink,
  SiteSettings,
} from "../api/designSettingsApi";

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
}: {
  title: string;
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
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

      {links.map((link, index) => (
        <div
          key={link.id}
          className="grid gap-3 rounded-lg border border-border p-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">
              <span>Label</span>
              <input
                value={link.label}
                onChange={(event) =>
                  onChange(
                    updateLink(links, link.id, {
                      label: event.target.value,
                    }),
                  )
                }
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
                  onChange(
                    updateLink(links, link.id, {
                      type,
                      target:
                        type === "section"
                          ? "services"
                          : type === "page"
                            ? "home"
                            : "https://example.com",
                      openInNewTab: type === "external",
                    }),
                  );
                }}
                className="rounded-lg border border-border bg-background px-3 py-2"
              >
                <option value="section">Page section</option>
                <option value="page">Internal page</option>
                <option value="external">External URL</option>
              </select>
            </label>
          </div>

          <label className="grid gap-1 text-sm">
            <span>
              {link.type === "section"
                ? "Section ID"
                : link.type === "page"
                  ? "Page slug"
                  : "URL"}
            </span>
            <input
              value={link.target}
              onChange={(event) =>
                onChange(
                  updateLink(links, link.id, {
                    target: event.target.value,
                  }),
                )
              }
              maxLength={2048}
              placeholder={
                link.type === "section"
                  ? "services"
                  : link.type === "page"
                    ? "about"
                    : "https://example.com"
              }
              className="rounded-lg border border-border bg-background px-3 py-2"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={link.visible}
                onChange={(event) =>
                  onChange(
                    updateLink(links, link.id, {
                      visible: event.target.checked,
                    }),
                  )
                }
              />
              Visible
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={link.openInNewTab}
                onChange={(event) =>
                  onChange(
                    updateLink(links, link.id, {
                      openInNewTab: event.target.checked,
                    }),
                  )
                }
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
                  onChange(
                    updateLink(links, link.id, {
                      displayOrder: Number(event.target.value),
                    }),
                  )
                }
                className="w-20 rounded-lg border border-border bg-background px-2 py-1"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                onChange(links.filter((item) => item.id !== link.id))
              }
              className="ml-auto text-sm text-red-600"
            >
              Remove
            </button>
          </div>

          <span className="text-xs text-muted">Link {index + 1}</span>
        </div>
      ))}
    </div>
  );
}

export default function SiteSettingsEditor({
  value,
  onChange,
}: SiteSettingsEditorProps) {
  const navigation = value.navigation;
  const footer = value.footer;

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

  return (
    <div className="grid gap-6">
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
                      updateColumn(column.id, { visible: event.target.checked })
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
          title="Social links"
          links={footer.socialLinks}
          onChange={(socialLinks) => updateFooter({ socialLinks })}
        />
      </section>
    </div>
  );
}
