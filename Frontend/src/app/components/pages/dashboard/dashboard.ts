import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import type { DashboardAnalysis, DashboardData, DashboardPeriod } from '../../../models/dashboard';
import { Auth } from '../../../services/auth';
import { DashboardApi } from '../../../services/dashboard';
import type { DashboardFilterPeriod } from './DashboardFilterPeriod';

@Component({
  imports: [CurrencyPipe, DecimalPipe],
  selector: 'app-dashboard',
  styleUrls: ['./dashboard.css', './dashboard-controls.css'],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly api = inject(DashboardApi);
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  private readonly currentDate = new Date();
  readonly today = this.formatToday(this.currentDate);
  readonly filterPeriods: readonly DashboardFilterPeriod[] = ['Daily', 'Weekly', 'Monthly', 'Custom'];
  readonly filterPeriod = signal<DashboardFilterPeriod>('Daily');
  readonly selectedDate = signal(this.toDateInput(this.currentDate));
  readonly customStart = signal(this.toDateInput(new Date(this.currentDate.getTime() - 6 * 86_400_000)));
  readonly customEnd = signal(this.toDateInput(this.currentDate));
  readonly analysis = signal<DashboardAnalysis>('sales');
  protected readonly dashboard = signal<DashboardData | null>(null);
  protected readonly pending = signal(false);
  protected readonly error = signal('');

  protected readonly chartLine = computed(() => {
    const points = this.dashboard()?.chart ?? [];
    if (!points.length) return 'M0 250 L1300 250';
    const max = Math.max(...points.map(point => point.value), 1);
    return points.map((point, index) => {
      const x = points.length === 1 ? 650 : (index / (points.length - 1)) * 1300;
      const y = 250 - (point.value / max) * 220;
      return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  });
  protected readonly chartArea = computed(() => `${this.chartLine()} L1300 280 L0 280 Z`);
  protected readonly chartLabels = computed(() => {
    const points = this.dashboard()?.chart ?? [];
    const stride = Math.max(1, Math.ceil(points.length / 13));
    return points.filter((_, index) => index % stride === 0 || index === points.length - 1);
  });

  constructor() {
    this.load();
  }

  protected setPeriod(period: DashboardFilterPeriod): void {
    this.filterPeriod.set(period);
    this.load();
  }

  protected setDate(value: string): void {
    if (!value) return;
    this.selectedDate.set(value.length === 7 ? `${value}-01` : value);
    this.load();
  }

  protected setCustomStart(value: string): void {
    this.customStart.set(value);
    this.load();
  }

  protected setCustomEnd(value: string): void {
    this.customEnd.set(value);
    this.load();
  }

  protected setAnalysis(value: string): void {
    if (value === 'sales' || value === 'enrollments' || value === 'courses') {
      this.analysis.set(value);
      this.load();
    }
  }

  protected percentChange(current: number, previous: number): string {
    if (previous === 0) return current === 0 ? '0%' : 'New';
    return `${Math.round(((current - previous) / previous) * 100)}%`;
  }

  protected get chartTitle(): string {
    return this.analysis() === 'sales' ? 'Revenue' : this.analysis() === 'enrollments' ? 'Enrollments' : 'Courses';
  }

  private load(): void {
    const token = this.auth.token();
    if (!token) {
      this.dashboard.set(null);
      this.error.set('Sign in with an administrator account to view analytics.');
      return;
    }

    const period = this.filterPeriod().toLowerCase() as DashboardPeriod;
    this.error.set('');
    this.pending.set(true);
    this.api.load({
      period,
      analysis: this.analysis(),
      date: this.selectedDate(),
      startDate: period === 'custom' ? this.customStart() : undefined,
      endDate: period === 'custom' ? this.customEnd() : undefined,
      token,
    }).pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.pending.set(false))).subscribe({
      next: data => this.dashboard.set(data),
      error: () => this.error.set('Could not load analytics from the server.'),
    });
  }

  private toDateInput(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private formatToday(date: Date): string {
    const day = date.getDate();
    const suffix = day >= 11 && day <= 13 ? 'th' : day % 10 === 1 ? 'st' : day % 10 === 2 ? 'nd' : day % 10 === 3 ? 'rd' : 'th';
    const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
    return `${day}${suffix} ${month} ${date.getFullYear()}`;
  }
}
