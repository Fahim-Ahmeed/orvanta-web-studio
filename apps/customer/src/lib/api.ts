
const configuredApiUrl =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "development"
    ? "http://localhost:5000"
    : undefined);

if (!configuredApiUrl) {
  throw new Error(
    "Missing API_URL or NEXT_PUBLIC_API_URL configuration.",
  );
}

const API_BASE_URL = configuredApiUrl
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export class PublicApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "PublicApiError";
  }
}

export async function fetchPublicApi<T>(
  path: string,
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });
  } catch {
    throw new PublicApiError(
      "Unable to connect to the public API.",
      503,
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : "The public API request failed.";

    throw new PublicApiError(message, response.status);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    payload.success !== true
  ) {
    throw new PublicApiError(
      "The public API returned an invalid response.",
      response.status,
    );
  }

  return payload as T;
}

export async function postPublicApi<T>(
  path: string,
  body: unknown,
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new PublicApiError(
      "Unable to connect to the public API. Please try again.",
      503,
    );
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      typeof payload === "object" &&
      payload !== null &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : "Your message could not be submitted. Please try again.";

    throw new PublicApiError(message, response.status);
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    !("success" in payload) ||
    payload.success !== true
  ) {
    throw new PublicApiError(
      "The API returned an invalid response.",
      response.status,
    );
  }

  return payload as T;
}
