
export type SkillStatus = "draft" | "published";

export interface Skill {
  _id: string;
  name: string;
  category: string;
  description: string;
  level: string;
  displayOrder: number;
  status: SkillStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SkillInput {
  name: string;
  category: string;
  description: string;
  level: string;
  displayOrder: number;
  status: SkillStatus;
}

export interface SkillResponse {
  success: boolean;
  message?: string;
  skill: Skill;
}

export interface SkillsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SkillsResponse {
  success: boolean;
  skills: Skill[];
  pagination: SkillsPagination;
}

export interface DeleteSkillResponse {
  success: boolean;
  message: string;
}
