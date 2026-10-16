import { fetchPublicApi, PublicApiError } from "./api";
import type {
  DesignTokens,
  PublishedDesignSettings,
  PublishedDesignSettingsResponse,
  PublishedPage,
  PublishedPageResponse,
} from "./types";

export async function getPublishedPage(
  slug: string,
): Promise<PublishedPage | null> {
  try {
    const response = await fetchPublicApi<PublishedPageResponse>(
      `/api/pages/public/${encodeURIComponent(slug)}`,
    );

    return response.data;
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getPublishedDesignTokens(): Promise<DesignTokens | null> {
  try {
    const response =
      await fetchPublicApi<PublishedDesignSettingsResponse>(
        "/api/design-settings/public",
      );

    return response.data.settings;
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}
export async function getPublishedDesignSettings(): Promise<PublishedDesignSettings | null> {
  try {
    const response =
      await fetchPublicApi<PublishedDesignSettingsResponse>(
        "/api/design-settings/public",
      );

    return response.data;
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}