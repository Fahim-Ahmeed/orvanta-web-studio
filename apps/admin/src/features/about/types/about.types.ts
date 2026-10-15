
export type AboutStatus = "draft" | "published";

export interface AboutInput {
  companyName: string;
  tagline: string;
  introduction: string;
  mission: string;
  vision: string;
  values: string[];
  logoAssetId: string;
  coverImageAssetId: string;
  status: AboutStatus;
}

export interface AboutMediaReference {
  assetId: string;
  secureUrl: string;
  displayName: string;
  altText: string;
}

export interface AboutProfile extends AboutInput {
  _id: string;
  createdAt: string;
  updatedAt: string;
  logoMedia?: AboutMediaReference | null;
  coverImageMedia?: AboutMediaReference | null;
}

export interface AboutResponse {
  success: boolean;
  message?: string;
  about: AboutProfile;
}

export interface AdminAboutResponse {
  success: boolean;
  message?: string;
  about: AboutProfile | null;
}

export interface PublicAboutResponse {
  success: boolean;
  message?: string;
  about: AboutProfile;
}
