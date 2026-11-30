import type { UserRow } from './UserRow';

export interface Transaction {
  id: number;
  customer: UserRow;
  status: 'Captured' | 'Pending' | 'Failed';
  paymentId: string;
  transferId: string;
  transferAmount: number;
  amount: number;
  itemType: string;
  item: string;
  date: string;
  invoiceNumber: string;
}