
export type ExperienceStatus = "draft" | "published";

export interface Experience {
  _id: string;
  title: string;
  organisation: string;
  description: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  displayOrder: number;
  status: ExperienceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ExperienceInput {
  title: string;
  organisation: string;
  description: string;
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  displayOrder: number;
  status: ExperienceStatus;
}

export interface ExperienceResponse {
  success: boolean;
  message?: string;
  experience: Experience;
}

export interface ExperiencesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ExperiencesResponse {
  success: boolean;
  experiences: Experience[];
  pagination: ExperiencesPagination;
}

export interface DeleteExperienceResponse {
  success: boolean;
  message: string;
}
