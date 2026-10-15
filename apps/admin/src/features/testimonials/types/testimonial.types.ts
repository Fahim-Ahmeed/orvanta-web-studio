export type TestimonialStatus = "draft" | "published";

export interface Testimonial {
  _id: string;
  reviewerName: string;
  roleCompany: string;
  content: string;
  mediaAssetId: string | null;
  rating: number | null;
  displayOrder: number;
  status: TestimonialStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialInput {
  reviewerName: string;
  roleCompany: string;
  content: string;
  mediaAssetId: string | null;
  rating: number | null;
  displayOrder: number;
  status: TestimonialStatus;
}

export interface TestimonialResponse {
  success: boolean;
  message?: string;
  data: Testimonial;
}

export interface TestimonialsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TestimonialsResponse {
  success: boolean;
  message?: string;
  data: Testimonial[];
  pagination: TestimonialsPagination;
}

export interface DeleteTestimonialResponse {
  success: boolean;
  message: string;
}
