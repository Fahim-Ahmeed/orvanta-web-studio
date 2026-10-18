import Image from "next/image";
import type { ContentItem } from "@/lib/content-data";

interface ClientsPartnersSectionProps {
  items: ContentItem[];
  variant: string;
  columns?: number;
}

interface LogoMedia {
  secureUrl: string;
  altText: string;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(item: ContentItem, key: string): number | null {
  const value = item[key];

  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readLogoMedia(item: ContentItem): LogoMedia | null {
  const value = item.logoMedia;

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const media = value as Record<string, unknown>;

  if (typeof media.secureUrl !== "string") {
    return null;
  }

  const secureUrl = getSafeHttpUrl(media.secureUrl);

  if (!secureUrl) {
    return null;
  }

  return {
    secureUrl,
    altText: typeof media.altText === "string" ? media.altText.trim() : "",
  };
}

function getSafeHttpUrl(value: string): string | null {
  if (!value.trim()) return null;

  try {
    const url = new URL(value.trim());

    if (
      (url.protocol !== "https:" && url.protocol !== "http:") ||
      !url.hostname
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

function getColumnClass(columns: number): string {
  const safeColumns = Number.isFinite(columns)
    ? Math.min(6, Math.max(1, Math.floor(columns)))
    : 4;

  switch (safeColumns) {
    case 1:
      return "grid-cols-1";
    case 2:
      return "grid-cols-2";
    case 3:
      return "grid-cols-2 sm:grid-cols-3";
    case 5:
      return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5";
    case 6:
      return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6";
    default:
      return "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
  }
}

function ClientPartnerCard({
  item,
  logoOnly,
}: {
  item: ContentItem;
  logoOnly: boolean;
}) {
  const name = readText(item, "name");
  const type = readText(item, "type");
  const description = readText(item, "description");
  const websiteUrl = getSafeHttpUrl(readText(item, "websiteUrl"));
  const logoMedia = readLogoMedia(item);

  if (!name) return null;

  const content = (
    <>
      <div className="relative flex h-20 w-full items-center justify-center sm:h-24">
        {logoMedia ? (
          <Image
            src={logoMedia.secureUrl}
            alt={logoMedia.altText || `${name} logo`}
            fill
            sizes="(max-width: 639px) 40vw, (max-width: 1023px) 25vw, 180px"
            className="object-contain p-2"
          />
        ) : (
          <span className="line-clamp-2 text-center text-base font-semibold text-[var(--site-foreground)]">
            {name}
          </span>
        )}
      </div>

      {!logoOnly && (
        <div className="mt-4 text-center">
          {type && (
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--site-primary)]">
              {type === "partner" ? "Partner" : "Client"}
            </p>
          )}

          <h3 className="mt-2 text-base font-semibold text-[var(--site-foreground)]">
            {name}
          </h3>

          {description && (
            <p className="mt-2 text-sm leading-6 text-[var(--site-muted)]">
              {description}
            </p>
          )}
        </div>
      )}
    </>
  );

  const cardClassName = [
    "group flex h-full min-w-0 flex-col justify-center rounded-2xl",
    "border border-[var(--site-border)] bg-[var(--site-surface)] p-4 sm:p-5",
    "transition duration-200 ease-out",
    "hover:border-[var(--site-primary)]/40 hover:shadow-md",
    "focus-within:outline focus-within:outline-2",
    "focus-within:outline-offset-4 focus-within:outline-[var(--site-primary)]",
    logoOnly ? "items-center" : "",
  ].join(" ");

  return (
    <article className={cardClassName}>
      {websiteUrl ? (
        <a
          href={websiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${name} website (opens in a new tab)`}
          className="block w-full rounded-lg outline-none"
        >
          {content}
        </a>
      ) : (
        content
      )}
    </article>
  );
}

export function ClientsPartnersSection({
  items,
  variant,
  columns = 4,
}: ClientsPartnersSectionProps) {
  const logoOnly = variant === "logos";

  const visibleItems = items
    .filter((item) => readText(item, "name").length > 0)
    .map((item, index) => ({
      item,
      index,
      order: readNumber(item, "displayOrder"),
    }))
    .sort((a, b) => {
      const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.order ?? Number.MAX_SAFE_INTEGER;

      return orderA - orderB || a.index - b.index;
    });

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <div
      className={`grid items-stretch gap-4 sm:gap-5 ${getColumnClass(columns)}`}
    >
      {visibleItems.map(({ item, index }) => (
        <ClientPartnerCard
          key={readText(item, "_id") || `${readText(item, "name")}-${index}`}
          item={item}
          logoOnly={logoOnly}
        />
      ))}
    </div>
  );
}
