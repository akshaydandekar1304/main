import { ActionMenu } from '../../../partials/action-menu/action-menu';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { actionIcons } from '../../../../shared/action-icons';
import type { UserPredicate } from '../../../../shared/custom-types/UserPredicate';
import type { Transaction } from '../../../../shared/interfaces/Transaction';
import type { UserRow } from '../../../../shared/interfaces/UserRow';
import { Filter } from '../../../partials/filter/filter';
import { Pagination } from '../../../partials/pagination/pagination';
import { Search } from '../../../partials/search/search';
import { TransactionDetails } from '../../../partials/transaction-details/transaction-details';

const customers: UserRow[] = ['Avery Gupta', 'Milan Verma', 'Anika Singh', 'Dev Patel', 'Priya Rao', 'Yash Shah'].map((name, index) => ({
  id: 13039 - index, name, email: `customer${index + 1}@example.com`,
  phone: `555012${index}`, handle: `@customer${index + 1}`, state: index % 2 ? 'Chhattisgarh' : 'Madhya Pradesh',
  joined: '2026-11-01T00:00:00+05:30',
}));

const transactions: Transaction[] = [
  { amount: 3420, transferAmount: 3207.22, item: 'MPPSC Forest 2026 – Lakshya Batch', date: '2026-11-30T14:46:00+05:30' },
  { amount: 1240, transferAmount: 1131.96, item: 'CGPSC Forest 2027', date: '2026-11-27T17:50:00+05:30' },
  { amount: 1220, transferAmount: 1131.96, item: 'CGPSC Forest 2027', date: '2026-11-26T13:00:00+05:30' },
  { amount: 1820, transferAmount: 1697.94, item: 'UPSC IFoS (Main) 2027', date: '2026-11-25T14:44:00+05:30' },
  { amount: 1240, transferAmount: 1131.96, item: 'CGPSC Forest 2027', date: '2026-11-23T16:27:00+05:30' },
  { amount: 1420, transferAmount: 1320.62, item: 'MPPSC Forest 2026 – Arjun batch', date: '2026-11-23T10:56:00+05:30' },
].map((record, index) => ({
  ...record, id: 7391 - index, customer: customers[index], status: 'Captured',
  paymentId: `pay_demo_${7391 - index}`, transferId: `trf_demo_${7391 - index}`,
  itemType: 'Batches', invoiceNumber: String(5580 - index),
  paymentMethod: 'upi', paymentSource: 'ANDROID', razorpayEmail: customers[index].email,
}));

@Component({
  imports: [ActionMenu, CurrencyPipe, DatePipe, Filter, Pagination, Search, TransactionDetails],
  selector: 'app-transactions',
  styleUrls: ['../sales-table.css', './transactions.css'],
  templateUrl: './transactions.html',
})
export class Transactions {
  protected readonly actionIcons = actionIcons;
  protected readonly customers = customers;
  protected readonly total = transactions.length;
  protected readonly matchesSearch = signal<UserPredicate>(() => true);
  protected readonly matchesFilters = signal<UserPredicate>(() => true);
  protected readonly sort = signal<{ field: 'id' | 'date'; ascending: boolean }>({ field: 'id', ascending: false });
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);

  protected readonly filtered = computed(() => {
    const search = this.matchesSearch();
    const filter = this.matchesFilters();
    const { field, ascending } = this.sort();
    return transactions.filter(row => search(row.customer) && filter({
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
