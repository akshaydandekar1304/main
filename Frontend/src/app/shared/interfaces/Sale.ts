import type { UserRow } from './UserRow';

export interface Sale {
  transactionId: string;
  customer: UserRow;
  product: string;
  type: string;
  date: string;
  expiry: string;
  earnings: number;
  remark?: string;
  enabled?: boolean;
  invoiceEnabled?: boolean;
}
