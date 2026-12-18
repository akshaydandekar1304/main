export type DashboardPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';
export type DashboardAnalysis = 'sales' | 'enrollments' | 'courses';

export interface DashboardMetric {
  current: number;
  previous: number;
}

export interface DashboardPoint {
  label: string;
  value: number;
}

export interface DashboardData {
  period: DashboardPeriod;
  start_date: string;
  end_date: string;
  analysis: DashboardAnalysis;
  students: DashboardMetric;
  sales_volume: DashboardMetric;
  revenue: DashboardMetric;
  chart: DashboardPoint[];
}
