export type UserRole = 'student' | 'educator' | 'organization' | 'admin';

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  organization_name?: string | null;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
  role: 'student' | 'organization';
  organization_name?: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface ForgotPasswordResponse {
  message: string;
  reset_url?: string | null;
}
