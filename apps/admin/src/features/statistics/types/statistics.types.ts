
export type StatisticsStatus = "draft" | "published";

export interface Statistics {
  _id: string;
  label: string;
  value: number;
  displayOrder: number;
  status: StatisticsStatus;
  prefix: StatisticsPrefix;
  suffix: StatisticsSuffix;
  createdAt: string;
  updatedAt: string;
}

export interface StatisticsInput {
  label: string;
  value: number;
  displayOrder: number;
  prefix: StatisticsPrefix;
  suffix: StatisticsSuffix;
  status: StatisticsStatus;
}
export type StatisticsPrefix = "" | "৳" | "$" | "€";
export type StatisticsSuffix = "" | "+" | "%" | "x";
export interface StatisticsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StatisticsListResponse {
  success: boolean;
  message?: string;
  statistics: Statistics[];
  pagination: StatisticsPagination;
}

export interface StatisticsResponse {
  success: boolean;
  message?: string;
  statistics: Statistics;
}

export interface DeleteStatisticsResponse {
  success: boolean;
  message: string;
}
