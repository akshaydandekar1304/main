export interface UserRow {
  id: number;
  name: string;
  email: string;
  phone: string;
  handle: string;
  state: string;
  joined: string;
  enabled?: boolean;
  type?: 'student' | 'staff';
  referralCredits?: number;
  otpVerified?: boolean;
}
