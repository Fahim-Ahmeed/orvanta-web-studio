import { fetchPublicApi, PublicApiError } from "./api";

export type ContentItem = Record<string, unknown>;
export type PublicContent = Record<string, ContentItem[]>;

const CONTENT_ENDPOINTS = [
  { key: "projects", path: "/api/projects/public", field: "projects" },
  { key: "services", path: "/api/services/public", field: "services" },
  { key: "skills", path: "/api/skills/public", field: "skills" },
  { key: "experiences", path: "/api/experiences/public", field: "experiences" },
  { key: "testimonials", path: "/api/testimonials/public", field: "data" },
  { key: "faqs", path: "/api/faqs/public", field: "faqs" },
  { key: "statistics", path: "/api/statistics/public", field: "statistics" },
  { key: "clientsPartners", path: "/api/clients-partners/public", field: "data" },
  { key: "workProcess", path: "/api/work-process/public", field: "workProcesses" },
] as const;

function extractItems(
  payload: Record<string, unknown>,
  field: string,
): ContentItem[] {
  const value = payload[field];

  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is ContentItem =>
      typeof item === "object" &&
      item !== null &&
      !Array.isArray(item),
  );
}

export async function getPublishedContent(): Promise<PublicContent> {
  const entries = await Promise.all(
    CONTENT_ENDPOINTS.map(async ({ key, path, field }) => {
      const payload = await fetchPublicApi<Record<string, unknown>>(path);
      return [key, extractItems(payload, field)] as const;
    }),
  );

  const content: PublicContent = Object.fromEntries(entries);

  try {
    const payload = await fetchPublicApi<Record<string, unknown>>(
      "/api/about/public",
    );
    const about = payload.about;

    content.about =
      typeof about === "object" &&
      about !== null &&
      !Array.isArray(about)
        ? [about as ContentItem]
        : [];
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) {
      content.about = [];
    } else {
      throw error;
    }
  }

  return content;
}
