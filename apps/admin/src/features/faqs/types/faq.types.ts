
export type FAQStatus = "draft" | "published";

export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  displayOrder: number;
  status: FAQStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FAQInput {
  question: string;
  answer: string;
  displayOrder: number;
  status: FAQStatus;
}

export interface FAQPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface FAQListResponse {
  success: boolean;
  message?: string;
  faqs: FAQ[];
  pagination: FAQPagination;
}

export interface FAQResponse {
  success: boolean;
  message?: string;
  faq: FAQ;
}

export interface DeleteFAQResponse {
  success: boolean;
  message: string;
}
