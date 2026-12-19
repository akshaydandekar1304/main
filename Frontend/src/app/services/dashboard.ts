import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { DashboardAnalysis, DashboardData, DashboardPeriod } from '../models/dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  load(options: {
    period: DashboardPeriod;
    analysis: DashboardAnalysis;
    date: string;
    startDate?: string;
    endDate?: string;
    token: string;
  }) {
    let params = new HttpParams()
      .set('period', options.period)
      .set('analysis', options.analysis)
      .set('date', options.date);
    if (options.startDate) params = params.set('start_date', options.startDate);
    if (options.endDate) params = params.set('end_date', options.endDate);
    return this.http.get<DashboardData>('/api/v1/dashboard', {
      params,
      headers: { Authorization: `Bearer ${options.token}` },
    });
  }
}
