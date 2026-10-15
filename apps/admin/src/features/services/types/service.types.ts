
export type ServiceStatus = "draft" | "published";

export interface Service {
  _id: string;
  title: string;
  slug: string;
  description: string;
  icon: string;
  mediaAssetId: string | null;
  displayOrder: number;
  status: ServiceStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceInput {
  title: string;
  slug: string;
  description: string;
  icon: string;
  mediaAssetId: string | null;
  displayOrder: number;
  status: ServiceStatus;
}

export interface ServiceResponse {
  success: boolean;
  message?: string;
  service: Service;
}

export interface ServicesPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ServicesResponse {
  success: boolean;
  services: Service[];
  pagination: ServicesPagination;
}

export interface DeleteServiceResponse {
  success: boolean;
  message: string;
}
