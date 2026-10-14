export interface PaginationOptions {
  defaultValue: number;
  maxValue?: number;
}

export function parsePositiveInteger(
  value: unknown,
  options: PaginationOptions,
): number | null {
  if (value === undefined) {
    return options.defaultValue;
  }

  if (typeof value !== "string" && typeof value !== "number") {
    return null;
  }

  const normalized = String(value);

  if (!/^[1-9]\d*$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);

  if (!Number.isSafeInteger(parsed)) {
    return null;
  }

  if (
    options.maxValue !== undefined &&
    parsed > options.maxValue
  ) {
    return null;
  }

  return parsed;
}

export function createPaginationMeta(
  page: number,
  limit: number,
  total: number,
): {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
} {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}