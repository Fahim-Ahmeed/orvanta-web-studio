
export type WorkProcessStatus = "draft" | "published";

export interface WorkProcess {
  _id: string;
  title: string;
  description: string;
  displayOrder: number;
  status: WorkProcessStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WorkProcessInput {
  title: string;
  description: string;
  displayOrder: number;
  status: WorkProcessStatus;
}

export interface WorkProcessPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface WorkProcessListResponse {
  success: boolean;
  message?: string;
  workProcesses: WorkProcess[];
  pagination: WorkProcessPagination;
}

export interface WorkProcessResponse {
  success: boolean;
  message?: string;
  workProcess: WorkProcess;
}

export interface DeleteWorkProcessResponse {
  success: boolean;
  message: string;
}
