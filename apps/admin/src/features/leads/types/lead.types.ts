export type LeadStatus =
  | "new"
  | "in_progress"
  | "replied"
  | "closed";

export interface LeadReplyHistoryItem {
  _id?: string;
  subject: string;
  message: string;
  sentAt: string;
  providerEmailId?: string;
}

export interface Lead {
  _id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  subject: string;
  message: string;
  status: LeadStatus;
  replyHistory?: LeadReplyHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface LeadListResponse {
  success: boolean;
  message: string;
  inquiries: Lead[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LeadResponse {
  success: boolean;
  message: string;
  inquiry: Lead;
}

export interface UpdateLeadStatusInput {
  id: string;
  status: LeadStatus;
}

export interface SendLeadReplyInput {
  id: string;
  subject: string;
  message: string;
}