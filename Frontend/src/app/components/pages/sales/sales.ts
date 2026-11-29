import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { actionIcons } from '../../../shared/action-icons';
import type { UserRow } from '../../../shared/interfaces/UserRow';
import { Filter } from '../../partials/filter/filter';
import { Search } from '../../partials/search/search';
import type { Sale } from '../../../shared/interfaces/Sale';
import type { SaleOption } from '../../../shared/custom-types/SaleOption';
import type { SaleView } from '../../../shared/custom-types/SaleView';
import type { UserPredicate } from '../../../shared/custom-types/UserPredicate';

const customers: UserRow[] = [
  { id: 13039, name: 'Milan Verma', email: 'milan@example.com', phone: '5550111', handle: '@milan', state: 'Madhya Pradesh', joined: '2026-11-25T09:00:00+05:30' },
  { id: 13029, name: 'Anika Singh', email: 'anika@example.com', phone: '5550112', handle: '@anika', state: 'Chhattisgarh', joined: '2026-11-24T09:00:00+05:30' },
];

const sampleSales: Sale[] = [
  { transactionId: 'pay_demo_13039_test', customer: customers[0], product: 'MEGA TEST SERIES | MPPSC Forest (Main) 2024', type: 'Test Series', date: '2026-11-27T17:50:00+05:30', expiry: '2027-11-27', earnings: 20 },
  { transactionId: 'pay_demo_13039_batch', customer: customers[0], product: 'CGPSC Forest 2027', type: 'Batches', date: '2026-11-27T17:50:00+05:30', expiry: '2028-11-27', earnings: 1220 },
  { transactionId: 'pay_demo_13029_batch', customer: customers[1], product: 'CGPSC Forest 2027', type: 'Batches', date: '2026-11-26T13:00:00+05:30', expiry: '2028-11-26', earnings: 1220 },
];

@Component({
  imports: [CurrencyPipe, DatePipe, Filter, Search],
  selector: 'app-sales',
  styleUrl: './sales.css',
  templateUrl: './sales.html',
})
export class Sales {
  private readonly sales = signal(sampleSales);
  readonly customers = customers;
  readonly views: readonly SaleView[] = ['Sales', 'Transactions'];
  readonly view = signal<SaleView>('Sales');
  readonly selectedSale = signal<Sale | null>(null);
  readonly editingSale = signal<Sale | null>(null);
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

  isActive(sale: Sale): boolean {
    return sale.enabled !== false && Date.now() < Date.parse(sale.expiry + 'T00:00:00+05:30') + 86_400_000;
  }

  setSaleOption(sale: Sale, field: SaleOption, value: boolean): void {
    this.sales.update(sales => sales.map(row =>
      row.transactionId === sale.transactionId ? { ...row, [field]: value } : row,
    ));
  }

  saveRemark(event: SubmitEvent, dialog: HTMLDialogElement, remark: string): void {
    event.preventDefault();
    const selected = this.selectedSale();
    this.sales.update(sales => sales.map(sale => sale === selected ? { ...sale, remark: remark.trim() } : sale));
    dialog.close();
  }

  openSaleForm(form: HTMLFormElement, dialog: HTMLDialogElement, sale: Sale | null): void {
    this.editingSale.set(sale);
    form.reset();
    if (sale) {
      const values = {
        customer: String(sale.customer.id), product: sale.product, type: sale.type,
        expiry: sale.expiry, earnings: String(sale.earnings),
      };
      for (const [name, value] of Object.entries(values)) {
        const field = form.elements.namedItem(name);
        if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) {
          field.value = value;
        }
      }
    }
    dialog.showModal();
  }

  saveSale(event: SubmitEvent, form: HTMLFormElement, dialog: HTMLDialogElement): void {
    event.preventDefault();
    const fields = new FormData(form);
    const customer = this.customers.find(user => user.id === Number(fields.get('customer')));
    const product = String(fields.get('product')).trim();
    if (!customer || !product) return;

    const editing = this.editingSale();
    const sale: Sale = {
      ...editing,
      transactionId: editing?.transactionId ?? 'manual_' + crypto.randomUUID(),
      customer,
      product,
      type: String(fields.get('type')),
      date: editing?.date ?? new Date().toISOString(),
      expiry: String(fields.get('expiry')),
      earnings: Number(fields.get('earnings')),
    };
    this.sales.update(sales => editing
      ? sales.map(row => row.transactionId === sale.transactionId ? sale : row)
      : [sale, ...sales]);
    form.reset();
    dialog.close();
  }
}
