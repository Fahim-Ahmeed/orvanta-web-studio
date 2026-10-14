
export type ApiSuccessResponse<
  T extends object = Record<string, never>,
> = {
  success: true;
  message?: string;
} & T;

export interface ApiErrorResponse {
  success: false;
  message: string;
  details?: unknown;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
