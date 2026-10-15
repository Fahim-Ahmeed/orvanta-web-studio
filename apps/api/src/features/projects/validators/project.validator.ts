import type { ValidationResult } from "../../../shared/validation/validation.types";
export interface ProjectInput {
  title: string;
  slug: string;
  description: string;
  client?: string;
  category: string;
  thumbnailUrl?: string;
  projectUrl?: string;
  status?: "draft" | "published";
  displayOrder?: number;
}

export interface ValidatedProjectInput {
  title: string;
  slug: string;
  description: string;
  client: string;
  category: string;
  thumbnailUrl: string;
  projectUrl: string;
  status: "draft" | "published";
  displayOrder: number;
}

function isValidOptionalUrl(value: string): boolean {
  if (!value) {
    return true;
  }

  try {
    const url = new URL(value);

    return (
      (url.protocol === "http:" ||
        url.protocol === "https:") &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

export function validateProjectInput(
  input: unknown,
):  ValidationResult<ValidatedProjectInput>  {
  if (
    typeof input !== "object" ||
    input === null ||
    Array.isArray(input)
  ) {
    return {
      success: false,
      message: "A valid project object is required.",
    };
  }

  const body = input as Record<string, unknown>;

  const allowedFields = new Set([
    "title",
    "slug",
    "description",
    "client",
    "category",
    "thumbnailUrl",
    "projectUrl",
    "status",
    "displayOrder",
  ]);

  if (
    Object.keys(body).some(
      (key) => !allowedFields.has(key),
    )
  ) {
    return {
      success: false,
      message: "The request contains unsupported fields.",
    };
  }

  const stringFields = [
    "title",
    "slug",
    "description",
    "category",
  ] as const;

  for (const field of stringFields) {
    if (
      typeof body[field] !== "string" ||
      body[field].trim().length === 0
    ) {
      return {
        success: false,
        message: `${field} is required.`,
      };
    }
  }

  const title = (body.title as string).trim();
  const slug = (body.slug as string).trim().toLowerCase();
  const description = (
    body.description as string
  ).trim();
  const category = (body.category as string).trim();

  if (title.length < 2 || title.length > 150) {
    return {
      success: false,
      message: "Title must be between 2 and 150 characters.",
    };
  }

  if (
    slug.length > 180 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    return {
      success: false,
      message: "Slug must contain lowercase letters, numbers and single hyphens.",
    };
  }

  if (description.length > 5000) {
    return {
      success: false,
      message: "Description cannot exceed 5000 characters.",
    };
  }

  if (category.length > 100) {
    return {
      success: false,
      message: "Category cannot exceed 100 characters.",
    };
  }

  const client =
    typeof body.client === "string"
      ? body.client.trim()
      : "";

  if (
    body.thumbnailUrl !== undefined &&
    typeof body.thumbnailUrl !== "string"
  ) {
    return {
      success: false,
      message: "Thumbnail URL must be a string.",
    };
  }

  if (
    body.projectUrl !== undefined &&
    typeof body.projectUrl !== "string"
  ) {
    return {
      success: false,
      message: "Project URL must be a string.",
    };
  }

  const thumbnailUrl =
    typeof body.thumbnailUrl === "string"
      ? body.thumbnailUrl.trim()
      : "";

  const projectUrl =
    typeof body.projectUrl === "string"
      ? body.projectUrl.trim()
      : "";

  if (
    client.length > 150 ||
    (body.client !== undefined &&
      typeof body.client !== "string")
  ) {
    return {
      success: false,
      message: "Client must be a string of at most 150 characters.",
    };
  }

  if (
    thumbnailUrl.length > 2048 ||
    !isValidOptionalUrl(thumbnailUrl)
  ) {
    return {
      success: false,
      message: "Thumbnail URL must be a valid HTTP or HTTPS URL.",
    };
  }

  if (
    projectUrl.length > 2048 ||
    !isValidOptionalUrl(projectUrl)
  ) {
    return {
      success: false,
      message: "Project URL must be a valid HTTP or HTTPS URL.",
    };
  }

  const status = body.status ?? "draft";

  if (
    status !== "draft" &&
    status !== "published"
  ) {
    return {
      success: false,
      message: "Status must be draft or published.",
    };
  }

  const displayOrder = body.displayOrder ?? 0;

  if (
    typeof displayOrder !== "number" ||
    !Number.isSafeInteger(displayOrder) ||
    displayOrder < 0
  ) {
    return {
      success: false,
      message: "Display order must be a non-negative integer.",
    };
  }

  return {
    success: true,
    data: {
      title,
      slug,
      description,
      client,
      category,
      thumbnailUrl,
      projectUrl,
      status,
      displayOrder,
    },
  };
}
