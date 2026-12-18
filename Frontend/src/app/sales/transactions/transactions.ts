import { ActionMenu } from '../../components/partials/action-menu/action-menu';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { actionIcons } from '../../shared/action-icons';
import type { UserPredicate } from '../../shared/custom-types/UserPredicate';
import type { Transaction } from '../Transaction';
import type { UserRow } from '../../shared/interfaces/UserRow';
import { Filter } from '../../components/partials/filter/filter';
import { Pagination } from '../../components/partials/pagination/pagination';
import { Search } from '../../components/partials/search/search';
import { TransactionDetails } from '../transaction-details/transaction-details';
import { PortalDataApi } from '../../services/portal-data';

@Component({
  imports: [ActionMenu, CurrencyPipe, DatePipe, Filter, Pagination, Search, TransactionDetails],
  selector: 'app-transactions',
  styleUrls: ['../sales-table.css', './transactions.css'],
  templateUrl: './transactions.html',
})
export class Transactions {
  private readonly api = inject(PortalDataApi);
  protected readonly actionIcons = actionIcons;
  protected readonly transactions = signal<Transaction[]>([]);
  protected readonly customers = computed<UserRow[]>(() => [...new Map(this.transactions().map(row => [row.customer.id, row.customer])).values()]);
  protected readonly total = computed(() => this.transactions().length);
  protected readonly error = signal('');
  protected readonly matchesSearch = signal<UserPredicate>(() => true);
  protected readonly matchesFilters = signal<UserPredicate>(() => true);
  protected readonly sort = signal<{ field: 'id' | 'date'; ascending: boolean }>({ field: 'id', ascending: false });
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);

  protected readonly filtered = computed(() => {
    const search = this.matchesSearch();
    const filter = this.matchesFilters();
    const { field, ascending } = this.sort();
    return this.transactions().filter(row => search(row.customer) && filter({
      ...row.customer, joined: row.date, enabled: row.status === 'Captured',
    })).sort((first, second) => {
      const order = field === 'id' ? first.id - second.id : Date.parse(first.date) - Date.parse(second.date);
      return (ascending ? order : -order) || second.id - first.id;
    });
  });
  protected readonly rows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  constructor() {
    this.api.transactions().subscribe({
      next: rows => this.transactions.set(rows),
      error: () => this.error.set('Could not load transactions from MongoDB.'),
    });
  }

  protected sortBy(field: 'id' | 'date'): void {
    this.sort.update(current => ({ field, ascending: current.field === field && !current.ascending }));
    this.page.set(1);
  }

  protected sortDirection(field: 'id' | 'date'): 'ascending' | 'descending' | null {
    const sort = this.sort();
    return sort.field === field ? (sort.ascending ? 'ascending' : 'descending') : null;
  }

  protected exportTransactions(): void {
    const rows = this.filtered().map(row => [
      row.id, row.customer.name, row.customer.email, row.customer.phone, row.customer.handle,
      row.status, row.paymentId, row.transferId, row.transferAmount, row.amount,
      row.itemType, row.item, row.date, row.invoiceNumber,
    ].map(value => {
      const cell = String(value);
      const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(cell) ? "'" + cell : cell;
      return '"' + safe.replaceAll('"', '""') + '"';
    }).join(','));
    const url = URL.createObjectURL(new Blob([
      ['S. No.,Name,Email,Phone,Username,Status,Payment ID,Transfer ID,Transfer amount,Amount,Item type,Item,Date,Invoice No.', ...rows].join('\r\n'),
    ], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transactions.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}
