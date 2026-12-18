import type { UserRow } from '../shared/interfaces/UserRow';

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
  paymentMethod?: string;
  razorpayEmail?: string;
  razorpayPhone?: string;
  paymentSource?: string;
  refundedAt?: string;
  cgst?: number;
  sgst?: number;
  igst?: number;
}