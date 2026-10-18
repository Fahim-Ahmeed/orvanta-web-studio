import type { ReactNode } from "react";
import type { PageSection } from "@/lib/types";
import { ServicesSection } from "@/components/page-builder/sections/services-section";
import type { PublicContent, ContentItem } from "@/lib/content-data";
import { ProjectsSection } from "@/components/page-builder/sections/projects-section";
import { SkillsSection } from "@/components/page-builder/sections/skills-section";
import { ProcessSection } from "@/components/page-builder/sections/process-section";
import { ClientsPartnersSection } from "@/components/page-builder/sections/clients-partners-section";
import { ExperienceSection } from "@/components/page-builder/sections/experience-section";
import { TestimonialsSection } from "@/components/page-builder/sections/testimonials-section";
import { FAQSection } from "@/components/page-builder/sections/faq-section";
import { StatisticsSection } from "@/components/page-builder/sections/statistics-section";
import Link from "next/link";
import Image from "next/image";
import { SectionReveal } from "@/components/page-builder/section-reveal";
import { MediaImage } from "@/components/page-builder/media-image";
import type { ResolvedMedia } from "@/components/page-builder/media-image";
interface SectionRendererProps {
  sections: PageSection[];
  content: PublicContent;
}

type Settings = Record<string, unknown>;

function getText(settings: Settings, key: string, fallback = ""): string {
  const value = settings[key];
  return typeof value === "string" ? value : fallback;
}

function getNumber(settings: Settings, key: string, fallback: number): number {
  const value = settings[key];
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getStringArray(settings: Settings, key: string): string[] {
  const value = settings[key];
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}
function getResolvedMedia(
  source: Record<string, unknown>,
): ResolvedMedia | null {
  const value = source.resolvedMedia;

  if (typeof value !== "object" || value === null) {
    return null;
  }

  const media = value as Record<string, unknown>;
  const url =
    typeof media.url === "string"
      ? media.url
      : typeof media.secureUrl === "string"
        ? media.secureUrl
        : "";

  if (!url) return null;

  return {
    url,
    altText: typeof media.altText === "string" ? media.altText : undefined,
    displayName:
      typeof media.displayName === "string" ? media.displayName : undefined,
  };
}
function readText(item: ContentItem, keys: string[], fallback = ""): string {
  for (const key of keys) {
    const value = item[key];

    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }

  return fallback;
}

function selectItems(items: ContentItem[], ids: string[]): ContentItem[] {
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
  showProjectImages = false,
}: {
  items: ContentItem[];
  columns?: number;
  showProjectImages?: boolean;
}) {
  if (!items.length) return null;

  const safeColumns = Math.min(4, Math.max(1, Math.floor(columns)));

  const columnClass =
    safeColumns === 1
      ? "grid-cols-1"
      : safeColumns === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : safeColumns === 3
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div className={`grid gap-5 ${columnClass}`}>
      {items.map((item, index) => {
        const title = readText(
          item,
          ["title", "name", "question", "label", "heading"],
          `Item ${index + 1}`,
        );

        const description = readText(item, [
          "description",
          "summary",
          "answer",
          "content",
          "excerpt",
          "bio",
        ]);

        const thumbnailUrl = readText(item, ["thumbnailUrl"]);

        return (
          <article
            key={readText(item, ["_id", "id", "slug"]) || `${title}-${index}`}
            className="min-w-0 overflow-hidden rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-6"
          >
            {showProjectImages && thumbnailUrl ? (
              <div className="relative mb-4 aspect-video overflow-hidden rounded-xl">
                <Image
                  src={thumbnailUrl}
                  alt={`${title} project thumbnail`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>
            ) : null}

            <h3 className="break-words text-lg font-semibold">{title}</h3>

            {description ? (
              <p className="mt-3 whitespace-pre-line break-words text-sm leading-6 text-[var(--site-muted)]">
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
      const split = section.variant === "split";
      const visual = section.variant === "visual";
      const media = getResolvedMedia(settings);

      const dark = getText(settings, "backgroundStyle") === "dark";
      const gradient = getText(settings, "backgroundStyle") === "gradient";
      const textCentered =
        centered || getText(settings, "textAlignment") === "center";
      const hasSideMedia = Boolean(media && (split || visual));

      const layoutClass = hasSideMedia
        ? "grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12"
        : "flex flex-col gap-8";

      const heroBackground = dark
        ? "bg-slate-950 text-white"
        : gradient
          ? "bg-gradient-to-br from-[var(--site-surface)] via-[var(--site-background)] to-[var(--site-surface)]"
          : "bg-[var(--site-surface)]";

      return (
        <div
          className={`relative isolate overflow-hidden rounded-3xl border border-white/[0.06] px-6 py-14 shadow-2xl shadow-black/10 sm:px-10 sm:py-20 lg:px-12 lg:py-24 ${heroBackground}`}
        >
          {dark ? (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-28 -z-10 size-96 rounded-full bg-emerald-400/[0.10] blur-[100px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 left-1/4 -z-10 size-80 rounded-full bg-cyan-500/[0.07] blur-[100px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 opacity-[0.10]"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.35) 0.7px, transparent 0.7px)",
                  backgroundSize: "24px 24px",
                }}
              />
            </>
          ) : null}

          <div className={layoutClass}>
            <div
              className={`relative z-10 w-full ${
                textCentered && !hasSideMedia
                  ? "mx-auto max-w-3xl text-center"
                  : ""
              }`}
            >
              {getText(settings, "eyebrow") ? (
                <p className="mb-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--site-accent)] sm:text-sm">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[var(--site-accent)] shadow-[0_0_12px_var(--site-accent)]"
                  />
                  {getText(settings, "eyebrow")}
                </p>
              ) : null}

              <h1
                className={`max-w-3xl text-4xl font-bold leading-[1.08] tracking-[-0.045em] sm:text-5xl lg:text-6xl xl:text-7xl ${
                  textCentered && !hasSideMedia ? "mx-auto" : ""
                }`}
              >
                {title || "Build Something Exceptional"}
              </h1>

              {description ? (
                <p
                  className={`mt-6 max-w-xl whitespace-pre-line text-base leading-7 sm:text-lg sm:leading-8 ${
                    dark ? "text-slate-300" : "text-[var(--site-muted)]"
                  } ${textCentered && !hasSideMedia ? "mx-auto" : ""}`}
                >
                  {description}
                </p>
              ) : null}

              <div
                className={`mt-8 flex flex-wrap gap-3 ${
                  textCentered && !hasSideMedia ? "justify-center" : ""
                }`}
              >
                <Link
                  href={getText(settings, "primaryCtaHref", "/contact")}
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-[var(--site-primary)] px-6 py-3 text-sm font-semibold text-[var(--site-primary-foreground)] shadow-lg shadow-emerald-950/15 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-primary)]"
                >
                  {getText(settings, "primaryCtaLabel", "Start a Project")}
                  <span aria-hidden="true" className="ml-2 text-base">
                    ↗
                  </span>
                </Link>

                <Link
                  href={getText(settings, "secondaryCtaHref", "/projects")}
                  className={`inline-flex min-h-12 items-center justify-center rounded-full border px-6 py-3 text-sm font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--site-primary)] ${
                    dark
                      ? "border-white/15 bg-white/[0.03] text-white hover:border-white/30 hover:bg-white/[0.08]"
                      : "border-[var(--site-border)] hover:bg-[var(--site-surface)]"
                  }`}
                >
                  {getText(settings, "secondaryCtaLabel", "View Our Work")}
                </Link>
              </div>
            </div>

            {hasSideMedia && media ? (
              <div className="relative w-full lg:pl-2">
                <div
                  aria-hidden="true"
                  className={`absolute -inset-3 rounded-[2rem] blur-2xl ${
                    dark ? "bg-emerald-400/[0.08]" : "bg-black/[0.04]"
                  }`}
                />
                <div
                  className={`relative overflow-hidden rounded-2xl border p-1.5 shadow-2xl sm:rounded-3xl ${
                    dark
                      ? "border-white/10 bg-white/[0.04] shadow-black/30"
                      : "border-[var(--site-border)] bg-[var(--site-background)] shadow-black/10"
                  }`}
                >
                  <MediaImage
                    media={media}
                    className="aspect-[4/3] w-full rounded-xl sm:rounded-2xl"
                    sizes="(max-width: 1024px) 100vw, 55vw"
                    priority
                  />
                </div>
                {dark ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-3 -right-3 -z-10 size-24 rounded-full border border-emerald-400/20"
                  />
                ) : null}
              </div>
            ) : null}
          </div>

          {media && centered ? (
            <div className="relative mx-auto mt-10 max-w-5xl">
              <div
                aria-hidden="true"
                className={`absolute -inset-3 rounded-3xl blur-2xl ${
                  dark ? "bg-emerald-400/[0.08]" : "bg-black/[0.04]"
                }`}
              />
              <div
                className={`relative overflow-hidden rounded-2xl border p-1.5 shadow-2xl sm:rounded-3xl ${
                  dark
                    ? "border-white/10 bg-white/[0.04]"
                    : "border-[var(--site-border)]"
                }`}
              >
                <MediaImage
                  media={media}
                  className="aspect-[16/9] w-full rounded-xl sm:rounded-2xl"
                  sizes="(max-width: 768px) 100vw, 1024px"
                />
              </div>
            </div>
          ) : null}
        </div>
      );
    }

    case "highlights": {
      const rawItems = settings.items;
      const items = Array.isArray(rawItems)
        ? rawItems
            .filter(
              (item): item is string =>
                typeof item === "string" && item.trim().length > 0,
            )
            .map((item) => ({ title: item.trim() }))
        : [];

      return (
        <>
          <SectionHeading title={title} description={description} />

          {section.variant === "inline" ? (
            <ul className="flex flex-wrap gap-3">
              {items.map((item, index) => (
                <li
                  key={`${item.title}-${index}`}
                  className="inline-flex min-w-0 items-center gap-3 rounded-full border border-[var(--site-border)] bg-[var(--site-surface)] px-4 py-3 text-sm font-medium text-[var(--site-foreground)]"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--site-primary)]/10 text-xs font-bold text-[var(--site-primary)]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="break-words">{item.title}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ContentCards items={items} columns={3} />
          )}
        </>
      );
    }

    case "about": {
      const about = content.about?.[0];
      const editorial = section.variant === "editorial";

      const media =
        getResolvedMedia(settings) ??
        (about?.coverImageMedia && typeof about.coverImageMedia === "object"
          ? getResolvedMedia({
              resolvedMedia: about.coverImageMedia,
            })
          : about?.logoMedia && typeof about.logoMedia === "object"
            ? getResolvedMedia({
                resolvedMedia: about.logoMedia,
              })
            : null);

      const usePublished = settings.usePublishedAbout === true;

      const aboutTitle = usePublished
        ? readText(about ?? {}, ["title", "name", "companyName"], title)
        : title;

      const aboutDescription = usePublished
        ? readText(
            about ?? {},
            ["description", "content", "tagline"],
            description,
          )
        : description;

      const details = [
        {
          label: "Mission",
          value: readText(about ?? {}, ["mission"]),
        },
        {
          label: "Vision",
          value: readText(about ?? {}, ["vision"]),
        },
        {
          label: "Overview",
          value: readText(about ?? {}, ["summary"]),
        },
      ].filter((item) => item.value.length > 0);

      const detailContent = details.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {details.map((item) => (
            <article
              key={item.label}
              className="min-w-0 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5"
            >
              <h3 className="text-sm font-semibold text-[var(--site-primary)]">
                {item.label}
              </h3>
              <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-[var(--site-muted)]">
                {item.value}
              </p>
            </article>
          ))}
        </div>
      );

      if (editorial) {
        return (
          <div className="mx-auto max-w-5xl">
            <div className="max-w-3xl">
              <SectionHeading
                title={aboutTitle}
                description={aboutDescription}
              />
            </div>

            {detailContent}

            {media && (
              <div className="mt-8">
                <MediaImage
                  media={media}
                  className="aspect-[16/7] w-full"
                  sizes="(max-width: 768px) 100vw, 1024px"
                />
              </div>
            )}
          </div>
        );
      }

      return (
        <div
          className={`grid items-center gap-8 md:gap-12 ${
            media ? "md:grid-cols-2" : "grid-cols-1"
          }`}
        >
          <div className="min-w-0">
            <SectionHeading title={aboutTitle} description={aboutDescription} />

            {detailContent}
          </div>

          {media && (
            <div className="min-w-0">
              <MediaImage
                media={media}
                className="aspect-[4/3] w-full"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
          )}
        </div>
      );
    }

    case "services":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ServicesSection
            items={selectItems(
              content.services ?? [],
              getStringArray(settings, "serviceIds"),
            )}
            variant={section.variant}
            columns={getNumber(settings, "columns", 3)}
          />
        </>
      );

    case "skills":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <SkillsSection
            items={selectItems(
              content.skills ?? [],
              getStringArray(settings, "skillIds"),
            )}
            variant={section.variant}
            columns={getNumber(
              settings,
              "columns",
              section.variant === "compact" ? 4 : 3,
            )}
          />
        </>
      );

    case "projects":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ProjectsSection
            items={selectItems(
              content.projects ?? [],
              getStringArray(settings, "projectIds"),
            ).slice(
              0,
              Math.max(0, Math.floor(getNumber(settings, "itemLimit", 6))),
            )}
            variant={section.variant}
            columns={getNumber(settings, "columns", 3)}
          />
        </>
      );

    case "process":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ProcessSection
            items={selectItems(
              content.workProcess ?? [],
              getStringArray(settings, "stepIds"),
            )}
            variant={section.variant}
          />
        </>
      );
    case "experience":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ExperienceSection
            items={selectItems(
              content.experiences ?? [],
              getStringArray(settings, "experienceIds"),
            ).slice(
              0,
              Math.max(0, Math.floor(getNumber(settings, "itemLimit", 6))),
            )}
            variant={section.variant}
          />
        </>
      );
    case "clients-partners":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <ClientsPartnersSection
            items={selectItems(
              content.clientsPartners ?? [],
              getStringArray(settings, "clientPartnerIds"),
            )}
            variant={section.variant}
            columns={getNumber(settings, "columns", 4)}
          />
        </>
      );

    case "testimonials":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <TestimonialsSection
            items={selectItems(
              content.testimonials ?? [],
              getStringArray(settings, "testimonialIds"),
            ).slice(
              0,
              Math.max(0, Math.floor(getNumber(settings, "itemLimit", 6))),
            )}
            variant={section.variant}
          />
        </>
      );

    case "faq":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <FAQSection
            items={selectItems(
              content.faqs ?? [],
              getStringArray(settings, "faqIds"),
            )}
            variant={section.variant}
            allowMultipleOpen={settings.allowMultipleOpen === true}
          />
        </>
      );
    case "statistics":
      return (
        <>
          <SectionHeading title={title} description={description} />
          <StatisticsSection
            items={selectItems(
              content.statistics ?? [],
              getStringArray(settings, "statisticIds"),
            )}
            columns={getNumber(settings, "columns", 3)}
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

            <Link
              href="/contact"
              className="mt-5 inline-flex rounded-full bg-[var(--site-primary)] px-6 py-3 text-sm font-semibold text-[var(--site-primary-foreground)]"
            >
              Contact Us
            </Link>
          </div>
        </div>
      );

    case "cta":
      return (
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[var(--site-primary)] px-6 py-12 text-[var(--site-primary-foreground)] md:flex-row md:items-center">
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

export function SectionRenderer({ sections, content }: SectionRendererProps) {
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
          className="mx-auto w-full max-w-[var(--site-container-width)] scroll-mt-28 px-5"
          style={{
            paddingTop: "var(--site-section-y)",
            paddingBottom: "var(--site-section-y)",
          }}
        >
          <SectionReveal preset={section.animationPreset}>
            <SectionContent section={section} content={content} />
          </SectionReveal>
        </section>
      ))}
    </>
  );
}
