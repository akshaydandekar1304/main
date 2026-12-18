import type { UserRow } from '../shared/interfaces/UserRow';

export interface Sale {
  transactionId: string;
  customer: UserRow;
  product: string;
  type: string;
  date: string;
  expiry: string;
  earnings: number;
  startDate?: string;
  aadhaarImageUrl?: string;
  refundStatus?: string;
  remark?: string;
  enabled?: boolean;
  invoiceEnabled?: boolean;
}
