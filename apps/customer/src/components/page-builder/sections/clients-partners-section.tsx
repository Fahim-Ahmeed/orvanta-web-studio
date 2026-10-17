import Image from "next/image";
import type { ContentItem } from "@/lib/content-data";

interface ClientsPartnersSectionProps {
  items: ContentItem[];
  variant: string;
  columns?: number;
}

function readText(item: ContentItem, key: string): string {
  const value = item[key];
  return typeof value === "string" ? value.trim() : "";
}

function getColumnClass(columns: number): string {
  switch (Math.min(6, Math.max(1, Math.floor(columns)))) {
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
  const websiteUrl = readText(item, "websiteUrl");

  const logoMedia =
    typeof item.logoMedia === "object" && item.logoMedia !== null
      ? (item.logoMedia as Record<string, unknown>)
      : null;

  const logoUrl =
    logoMedia && typeof logoMedia.secureUrl === "string"
      ? logoMedia.secureUrl
      : "";

  const logoAlt =
    logoMedia && typeof logoMedia.altText === "string"
      ? logoMedia.altText
      : name;

  const safeWebsiteUrl = (() => {
    try {
      const url = new URL(websiteUrl);
      return url.protocol === "https:" || url.protocol === "http:"
        ? url.href
        : null;
    } catch {
      return null;
    }
  })();

  const logo = logoUrl ? (
    <div className="relative flex h-16 w-full items-center justify-center">
      <Image
        src={logoUrl}
        alt={logoAlt || name || "Client or partner logo"}
        fill
        sizes="(max-width: 640px) 40vw, (max-width: 1024px) 25vw, 180px"
        className="object-contain"
      />
    </div>
  ) : (
    <span className="text-base font-semibold">{name}</span>
  );

  const content = (
    <>
      {logo}
      {!logoOnly && (
        <>
          {type && (
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[var(--site-primary)]">
              {type === "partner" ? "Partner" : "Client"}
            </p>
          )}
          {description && (
            <p className="mt-2 text-sm leading-6 text-[var(--site-muted)]">
              {description}
            </p>
          )}
        </>
      )}
    </>
  );

  return (
    <article
      className={`min-w-0 rounded-2xl border border-[var(--site-border)] bg-[var(--site-surface)] p-5 ${
        logoOnly ? "flex items-center justify-center" : ""
      }`}
    >
      {safeWebsiteUrl ? (
        <a
          href={safeWebsiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name ? `Visit ${name} website` : "Visit website"}
          className="block w-full rounded-lg outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--site-primary)]"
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
  if (items.length === 0) return null;

  const logoOnly = variant === "logos";

  return (
    <div
      className={`grid gap-4 ${getColumnClass(columns)} ${
        logoOnly ? "items-center" : ""
      }`}
    >
      {items.map((item, index) => (
        <ClientPartnerCard
          key={
            readText(item, "_id") ||
            readText(item, "name") ||
            `client-partner-${index}`
          }
          item={item}
          logoOnly={logoOnly}
        />
      ))}
    </div>
  );
}
