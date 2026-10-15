
export type ClientPartnerType = "client" | "partner";
export type ClientPartnerStatus = "draft" | "published";

export interface ClientPartnerLogo {
  assetId: string;
  secureUrl: string;
  displayName: string;
  altText: string;
}

export interface ClientPartner {
  _id: string;
  name: string;
  type: ClientPartnerType;
  description: string;
  websiteUrl: string;
  logoAssetId: string;
  logoMedia: ClientPartnerLogo | null;
  displayOrder: number;
  status: ClientPartnerStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ClientPartnerInput {
  name: string;
  type: ClientPartnerType;
  description: string;
  websiteUrl: string;
  logoAssetId: string;
  displayOrder: number;
  status: ClientPartnerStatus;
}

export interface ClientPartnersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ClientPartnersResponse {
  success: boolean;
  message: string;
  data: ClientPartner[];
  pagination: ClientPartnersPagination;
}

export interface ClientPartnerResponse {
  success: boolean;
  message: string;
  data: ClientPartner;
}

export interface DeleteClientPartnerResponse {
  success: boolean;
  message: string;
}
