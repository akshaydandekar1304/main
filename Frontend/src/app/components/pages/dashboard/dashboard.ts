import { Component, signal } from '@angular/core';
import type { DashboardFilterPeriod } from '../../../shared/custom-types/DashboardFilterPeriod';

@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrls: ['./dashboard.css', './dashboard-controls.css'],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly currentDate = new Date();
  readonly today = this.formatToday(this.currentDate);
  readonly filterDate = new Intl.DateTimeFormat('sv-SE').format(this.currentDate);
  readonly filterPeriods: readonly DashboardFilterPeriod[] = ['Daily', 'Weekly', 'Monthly', 'Custom'];
  readonly filterPeriod = signal<DashboardFilterPeriod>('Daily');

  private formatToday(date: Date): string {
    const day = date.getDate();
    const suffix =
      day >= 11 && day <= 13
        ? 'th'
        : day % 10 === 1
          ? 'st'
          : day % 10 === 2
            ? 'nd'
            : day % 10 === 3
              ? 'rd'
              : 'th';
    const month = new Intl.DateTimeFormat('en', { month: 'short' }).format(date);
    return `${day}${suffix} ${month} ${date.getFullYear()}`;
  }
}
