export interface Coupon {
  id: number;
  enabled?: boolean;
  showCountdown?: boolean;
  emails: string;
  discount: number;
  kind: 'percent' | 'fixed';
  products: string;
  code: string;
  affiliateUrl: string;
  expires: string;
}
