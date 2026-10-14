
export type ProjectStatus = "draft" | "published";

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  client: string;
  category: string;
  thumbnailUrl: string;
  projectUrl: string;
  status: ProjectStatus;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectInput {
  title: string;
  slug: string;
  description: string;
  client: string;
  category: string;
  thumbnailUrl: string;
  projectUrl: string;
  status: ProjectStatus;
  displayOrder: number;
}

export interface ProjectResponse {
  success: boolean;
  message?: string;
  project: Project;
}

export interface ProjectsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProjectsResponse {
  success: boolean;
  projects: Project[];
  pagination: ProjectsPagination;
}

export interface DeleteProjectResponse {
  success: boolean;
  message: string;
}
