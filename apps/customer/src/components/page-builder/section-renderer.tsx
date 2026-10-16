import type { CSSProperties, ReactNode } from "react";
import type { PageSection } from "@/lib/types";
import type { PublicContent, ContentItem } from "@/lib/content-data";

interface SectionRendererProps {
  sections: PageSection[];
  content: PublicContent;
}

type Settings = Record<string, unknown>;

function getText(
  settings: Settings,
  key: string,
  fallback = "",
): string {
  const value = settings[key];
  return typeof value === "string" ? value : fallback;
}

function getNumber(
  settings: Settings,
  key: string,
  fallback: number,
): number {
  const value = settings[key];
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallback;
}

function getStringArray(settings: Settings, key: string): string[] {
  const value = settings[key];
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function readText(
  item: ContentItem,
  keys: string[],
  fallback = "",
): string {
  for (const key of keys) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return fallback;
}

function selectItems(
  items: ContentItem[],
  ids: string[],
): ContentItem[] {
  if (!ids.length) return items;

  return ids
    .map((id) => items.find((item) => readText(item, ["_id", "id"]) === id))
    .filter((item): item is ContentItem => Boolean(item));
}

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="mb-8 max-w-3xl">
      {title ? (
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h2>
      ) : null}
      {description ? (
        <p className="mt-4 whitespace-pre-line leading-7 text-[var(--site-muted)]">
          {description}
        </p>
      ) : null}
    </header>
  );
}

function ContentCards({
  items,
  columns = 3,
}: {
  items: ContentItem[];
  columns?: number;
}) {
  if (!items.length) return null;

  const safeColumns = Math.min(4, Math.max(1, columns));

  return (
    <div
      className="grid gap-5"
      style={{
        gridTemplateColumns: `repeat(${safeColumns}, minmax(0, 1fr))`,
      } satisfies CSSProperties}
    >
      {items.map((item, index) => {
        const title = readText(
          item,
          ["title", "name", "question", "label", "heading"],
          `Item ${index + 1}`,
        );
        const description = readText(
          item,
          ["description", "summary", "answer", "content", "excerpt", "bio"],
        );

        return (
          <article
            key={readText(item, ["_id", "id", "slug"]) || `${title}-${index}`}
            className="rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6"
          >
            <h3 className="text-lg font-semibold">{title}</h3>
            {description ? (
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--site-muted)]">
                {description}
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
function SectionContent({
  section,
  content,
}: {
  section: PageSection;
  content: PublicContent;
}): ReactNode {
  const settings = section.settings ?? {};
  const title = getText(settings, "heading");
  const description = getText(settings, "description");

  switch (section.type) {
    case "hero": {
      const centered = section.variant === "centered";
      const dark = getText(settings, "backgroundStyle") === "dark";

      return (
        <div
          className={`rounded-3xl px-6 py-16 sm:px-12 sm:py-24 ${
            dark ? "bg-slate-950 text-white" : "bg-[var(--site-surface)]"
          } ${centered ? "text-center" : ""}`}
        >
          {getText(settings, "eyebrow") ? (
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--site-accent)]">
              {getText(settings, "eyebrow")}
            </p>
          ) : null}
          <div className={centered ? "mx-auto max-w-3xl" : "max-w-3xl"}>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
              {title || "Build Something Exceptional"}
            </h1>
            {description ? (
              <p className="mt-6 text-lg leading-8 opacity-80">
                {description}
              </p>
            ) : null}
            <div className={`mt-8 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
              <a
                href={getText(settings, "primaryCtaHref", "/contact")}
                className="rounded-full bg-[var(--site-primary)] px-6 py-3 text-sm font-semibold text-white"
              >
                {getText(settings, "primaryCtaLabel", "Start a Project")}
              </a>
              <a
                href={getText(settings, "secondaryCtaHref", "/projects")}
                className="rounded-full border border-[var(--site-border)] px-6 py-3 text-sm font-semibold"
              >
                {getText(settings, "secondaryCtaLabel", "View Our Work")}
              </a>
            </div>
          </div>
        </div>
      );
    }

    case "highlights": {
      const rawItems = settings.items;
      const items = Array.isArray(rawItems)
        ? rawItems.filter(
            (item): item is string => typeof item === "string",
          ).map((item) => ({ title: item }))
        : [];

      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards items={items} />
        </>
      );
    }

    case "about": {
      const about = content.about?.[0];
      const usePublished = settings.usePublishedAbout === true;
      return (
        <div className="grid gap-8 md:grid-cols-2">
          <SectionHeading
            title={usePublished ? readText(about ?? {}, ["title", "name"], title) : title}
            description={usePublished ? readText(about ?? {}, ["description", "content"], description) : description}
          />
          <div className="rounded-2xl bg-[var(--site-surface)] p-6 text-[var(--site-muted)]">
            {readText(about ?? {}, ["mission", "vision", "summary"])}
          </div>
        </div>
      );
    }

    case "services":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.services ?? [], getStringArray(settings, "serviceIds"))}
            columns={getNumber(settings, "columns", 3)}
          />
        </>
      );

    case "skills":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.skills ?? [], getStringArray(settings, "skillIds"))}
            columns={section.variant === "compact" ? 4 : 3}
          />
        </>
      );

    case "projects":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.projects ?? [], getStringArray(settings, "projectIds")).slice(
              0,
              getNumber(settings, "itemLimit", 6),
            )}
            columns={getNumber(settings, "columns", 3)}
          />
        </>
      );

    case "process":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.workProcess ?? [], getStringArray(settings, "stepIds"))}
          />
        </>
      );

    case "experience":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.experiences ?? [], getStringArray(settings, "experienceIds")).slice(
              0,
              getNumber(settings, "itemLimit", 6),
            )}
            columns={section.variant === "cards" ? 3 : 2}
          />
        </>
      );

    case "testimonials":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.testimonials ?? [], getStringArray(settings, "testimonialIds")).slice(
              0,
              getNumber(settings, "itemLimit", 6),
            )}
            columns={section.variant === "carousel" ? 1 : 2}
          />
        </>
      );

    case "faq":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <div className={section.variant === "two-column" ? "grid gap-4 md:grid-cols-2" : "grid gap-4"}>
            {selectItems(content.faqs ?? [], getStringArray(settings, "faqIds")).map((faq, index) => (
              <details
                key={readText(faq, ["_id", "id"]) || `faq-${index}`}
                className="rounded-xl border border-[var(--site-border)] p-5"
              >
                <summary className="cursor-pointer font-semibold">
                  {readText(faq, ["question", "title"], "Question")}
                </summary>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[var(--site-muted)]">
                  {readText(faq, ["answer", "description", "content"])}
                </p>
              </details>
            ))}
          </div>
        </>
      );

    case "statistics":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.statistics ?? [], getStringArray(settings, "statisticIds"))}
            columns={getNumber(settings, "columns", 3)}
          />
        </>
      );

    case "clients-partners":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ContentCards
            items={selectItems(content.clientsPartners ?? [], getStringArray(settings, "clientPartnerIds"))}
            columns={getNumber(settings, "columns", 4)}
          />
        </>
      );

    case "contact":
      return (
        <div className="grid gap-8 md:grid-cols-2">
          <SectionHeading title={title} description={description} />
          <div className="rounded-2xl bg-[var(--site-surface)] p-6">
            <p className="leading-7 text-[var(--site-muted)]">
              Get in touch to discuss your project and requirements.
            </p>
            <a
              href="/contact"
              className="mt-5 inline-flex rounded-full bg-[var(--site-primary)] px-6 py-3 text-sm font-semibold text-white"
            >
              Contact Us
            </a>
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[var(--site-primary)] px-6 py-12 text-white md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold">
              {title || "Ready to Get Started?"}
            </h2>
            {description ? <p className="mt-3">{description}</p> : null}
          </div>
          <a
            href={getText(settings, "buttonHref", "/contact")}
            className="inline-flex w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-950"
          >
            {getText(settings, "buttonLabel", "Contact Us")}
          </a>
        </div>
      );

    default:
      return null;
  }
}

export function SectionRenderer({
  sections,
  content,
}: SectionRendererProps) {
  const orderedSections = [...sections]
    .filter((section) => section.enabled)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return (
    <>
      {orderedSections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          data-section-type={section.type}
          data-section-variant={section.variant}
          className="mx-auto w-full max-w-[var(--site-container-width)] px-5"
          style={{
            paddingTop: "var(--site-section-y)",
            paddingBottom: "var(--site-section-y)",
          }}
        >
          <SectionContent section={section} content={content} />
        </section>
      ))}
    </>
  );
}
