export interface Admin {
  id: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  admin: Admin;
}

export interface LogoutResponse {
  success: boolean;
}

export interface MeResponse {
  success: boolean;
  admin: Admin;
}