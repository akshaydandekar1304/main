import { ActionMenu } from '../components/partials/action-menu/action-menu';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { actionIcons } from '../shared/action-icons';
import { Transactions } from './transactions/transactions';
import type { UserRow } from '../shared/interfaces/UserRow';
import { EditSales } from './edit-sales/edit-sales';
import { Filter } from '../components/partials/filter/filter';
import { Pagination } from '../components/partials/pagination/pagination';
import { SalesDetails } from './sales-details/sales-details';
import { Search } from '../components/partials/search/search';
import type { Sale } from './Sale';
import type { SaleOption } from './SaleOption';
import type { SaleView } from './SaleView';
import type { UserPredicate } from '../shared/custom-types/UserPredicate';
import { PortalDataApi } from '../services/portal-data';
import { apiError } from '../services/api-error';

@Component({
  imports: [ActionMenu, CurrencyPipe, DatePipe, EditSales, Filter, Pagination, SalesDetails, Search, Transactions],
  selector: 'app-sales',
  styleUrls: ['./sales-table.css', './sales.css'],
  templateUrl: './sales.html',
})
export class Sales {
  private readonly api = inject(PortalDataApi);
  protected readonly sales = signal<Sale[]>([]);
  readonly customers = computed<UserRow[]>(() => [...new Map(this.sales().map(sale => [sale.customer.id, sale.customer])).values()]);
  protected readonly error = signal('');
  readonly views: readonly SaleView[] = ['Sales', 'Transactions'];
  readonly view = signal<SaleView>('Sales');
  readonly selectedSale = signal<Sale | null>(null);
  readonly actionIcons = actionIcons;
  readonly switches = [
    { field: 'enabled', label: 'Enabled' },
    { field: 'invoiceEnabled', label: 'Enable Invoice' },
  ] as const;
  readonly matchesSearch = signal<UserPredicate>(() => true);
  readonly matchesFilters = signal<UserPredicate>(() => true);
  readonly visibleSales = computed(() => {
    const matchesSearch = this.matchesSearch();
    const matchesFilters = this.matchesFilters();
    return this.sales().filter(sale => matchesSearch(sale.customer) && matchesFilters({
      ...sale.customer,
      joined: sale.date,
      enabled: this.isActive(sale),
    }));
  });

  readonly pageSize = signal(10);
  readonly page = linkedSignal<number, number>({
    source: () => Math.max(1, Math.ceil(this.visibleSales().length / this.pageSize())),
    computation: (pageCount, previous) => Math.min(previous?.value ?? 1, pageCount),
  });
  readonly pagedSales = computed(() => {
    const size = this.pageSize();
    const start = (this.page() - 1) * size;
    return this.visibleSales().slice(start, start + size);
  });

  constructor() {
    this.api.sales().subscribe({ next: rows => this.sales.set(rows), error: () => this.error.set('Could not load sales from MongoDB.') });
  }

  selectView(view: SaleView): void {
    if (view === this.view()) return;
    this.view.set(view);
    this.matchesSearch.set(() => true);
    this.matchesFilters.set(() => true);
    this.page.set(1);
  }

  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.page.set(1);
  }

  isActive(sale: Sale): boolean {
    return sale.enabled !== false && Date.now() < Date.parse(sale.expiry + 'T00:00:00+05:30') + 86_400_000;
  }

  setSaleOption(sale: Sale, field: SaleOption, value: boolean): void {
    this.updateSale({ ...sale, [field]: value });
  }

  saveRemark(event: SubmitEvent, dialog: HTMLDialogElement, remark: string): void {
    event.preventDefault();
    const selected = this.selectedSale();
    if (selected) this.updateSale({ ...selected, remark: remark.trim() });
    dialog.close();
  }

  updateSale(sale: Sale): void {
    this.api.updateSale(sale).subscribe({
      next: saved => this.sales.update(sales => sales.map(row => row.transactionId === saved.transactionId ? saved : row)),
      error: error => this.error.set(apiError(error, 'Could not save this sale.')),
    });
  }
  saveSale(event: SubmitEvent, form: HTMLFormElement, dialog: HTMLDialogElement): void {
    event.preventDefault();
    const fields = new FormData(form);
    const customer = this.customers().find(user => user.id === Number(fields.get('customer')));
    const product = String(fields.get('product')).trim();
    if (!customer || !product) return;

    const sale: Sale = {
      transactionId: 'manual_' + crypto.randomUUID(),
      customer,
      product,
      type: String(fields.get('type')),
      date: new Date().toISOString(),
      expiry: String(fields.get('expiry')),
      earnings: Number(fields.get('earnings')),
    };
    this.api.addSale(sale).subscribe({
      next: saved => { this.sales.update(sales => [saved, ...sales]); this.page.set(1); form.reset(); dialog.close(); },
      error: error => this.error.set(apiError(error, 'Could not add this sale.')),
    });
  }
}
