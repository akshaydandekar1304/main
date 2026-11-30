export type UserRole = 'student' | 'educator' | 'admin';

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
  role: Exclude<UserRole, 'admin'>;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
