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

export type WhatsAppMessageStatus =
  | "pending"
  | "sent"
  | "delivered"
  | "read"
  | "failed"
  | "received";

export interface WhatsAppMessageItem {
  _id: string;
  inquiryId: string;
  recipientPhoneNumber: string;
  message: string;
  direction: "outbound" | "inbound";
  status: WhatsAppMessageStatus;
  providerMessageId?: string;
  errorCode?: string;
  errorMessage?: string;
  sentAt?: string | null;
  deliveredAt?: string | null;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
  providerTimestamp?: string | null;
}

export interface Lead {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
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

export interface WhatsAppHistoryResponse {
  success: boolean;
  message: string;
  messages: WhatsAppMessageItem[];
}

export interface SendWhatsAppMessageInput {
  id: string;
  message: string;
}

export interface SendWhatsAppMessageResponse {
  success: boolean;
  message: string;
  whatsappMessage: WhatsAppMessageItem;
}
