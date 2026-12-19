import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { actionIcons } from '../../../shared/action-icons';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, timer } from 'rxjs';
import type { Coupon } from './Coupon';
import { ActionMenu } from '../../partials/action-menu/action-menu';
import { Pagination } from '../../partials/pagination/pagination';
import { PortalDataApi } from '../../../services/portal-data';
import { apiError } from '../../../services/api-error';

type SortField = 'id' | 'emails' | 'code' | 'expires';

@Component({
  imports: [ActionMenu, DatePipe, Pagination],
  selector: 'app-coupons',
  templateUrl: './coupons.html',
  styleUrls: ['../../../sales/sales-table.css', './coupons.css'],
})
export class Coupons {
  private readonly api = inject(PortalDataApi);
  protected readonly actionIcons = actionIcons;
  protected readonly actionTarget = signal<Coupon | null>(null);
  protected readonly coupons = signal<Coupon[]>([]);
  protected readonly query = signal('');
  protected readonly status = signal('');
  protected readonly sort = signal<{ field: SortField; ascending: boolean }>({ field: 'id', ascending: true });
  protected readonly pageSize = signal(10);
  private readonly now = toSignal(timer(0, 1000).pipe(map(() => Date.now())), { initialValue: Date.now() });
  protected readonly discountType = signal<Coupon['kind']>('percent');
  protected readonly editing = signal<Coupon | null>(null);
  protected readonly affiliate = signal<Coupon | null>(null);
  protected readonly error = signal('');

  constructor() {
    this.api.coupons().subscribe({ next: rows => this.coupons.set(rows), error: () => this.error.set('Could not load coupons from MongoDB.') });
  }

  protected readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    const status = this.status();
    const { field, ascending } = this.sort();
    return this.coupons().filter(row =>
      (!status || this.couponStatus(row) === status) &&
      [row.code, row.products, row.emails || 'All'].some(value => value.toLowerCase().includes(query)),
    ).sort((a, b) => {
      const order = field === 'id' ? a.id - b.id : a[field].localeCompare(b[field]);
      return ascending ? order : -order;
    });
  });
  protected readonly page = linkedSignal<number, number>({
    source: () => Math.max(1, Math.ceil(this.filtered().length / this.pageSize())),
    computation: (count, previous) => Math.min(previous?.value ?? 1, count),
  });
  protected readonly rows = computed(() => {
    const offset = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(offset, offset + this.pageSize());
  });

  protected couponStatus(row: Coupon): 'Active' | 'Expired' | 'Disabled' {
    if (row.enabled === false) return 'Disabled';
    return Date.parse(row.expires + '+05:30') > this.now() ? 'Active' : 'Expired';
  }

  protected countdown(row: Coupon): string {
    const seconds = Math.max(0, Math.ceil((Date.parse(row.expires + '+05:30') - this.now()) / 1000));
    const days = Math.floor(seconds / 86400);
    const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      .map(value => String(value).padStart(2, '0')).join(':');
    return days ? `${days}d ${clock}` : clock;
  }

  protected closeEditorBackdrop(event: MouseEvent, dialog: HTMLDialogElement): void {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
      dialog.close();
    }
  }

  protected sortBy(field: SortField): void {
    this.sort.update(current => ({ field, ascending: current.field !== field || !current.ascending }));
    this.page.set(1);
  }

  protected sortDirection(field: SortField): string | null {
    const sort = this.sort();
    return sort.field === field ? (sort.ascending ? 'ascending' : 'descending') : null;
  }

  protected setEnabled(row: Coupon, enabled: boolean): void {
    this.api.updateCoupon({ ...row, enabled }).subscribe({
      next: saved => this.coupons.update(rows => rows.map(coupon => coupon.id === row.id ? saved : coupon)),
      error: error => this.error.set(apiError(error, 'Could not update this coupon.')),
    });
  }

  protected openUserEditor(row: Coupon, field: HTMLInputElement, dialog: HTMLDialogElement): void {
    this.actionTarget.set(row);
    field.value = row.emails;
    dialog.showModal();
  }

  protected saveUsers(event: SubmitEvent, emails: string, dialog: HTMLDialogElement): void {
    event.preventDefault();
    const id = this.actionTarget()?.id;
    const coupon = this.coupons().find(row => row.id === id);
    if (coupon) this.api.updateCoupon({ ...coupon, emails: emails.trim() }).subscribe({
      next: saved => this.coupons.update(rows => rows.map(row => row.id === id ? saved : row)),
      error: error => this.error.set(apiError(error, 'Could not update coupon users.')),
    });
    dialog.close();
  }

  protected deleteCoupon(dialog: HTMLDialogElement): void {
    const id = this.actionTarget()?.id;
    if (id === undefined) return;
    this.api.deleteCoupon(id).subscribe({
      next: () => { this.coupons.update(rows => rows.filter(row => row.id !== id)); dialog.close(); },
      error: () => this.error.set('Could not delete this coupon.'),
    });
  }

  protected openEditor(row: Coupon | null, form: HTMLFormElement, dialog: HTMLDialogElement, copy = false): void {
    this.editing.set(copy ? null : row);
    this.error.set('');
    form.reset();
    this.discountType.set(row?.kind ?? 'percent');
    const advanced = form.querySelector('details');
    if (advanced) advanced.open = !row || copy;
    const countdown = form.elements.namedItem('showCountdown');
    if (countdown instanceof HTMLInputElement) countdown.checked = row?.showCountdown ?? false;
    if (row) {
      for (const name of ['emails', 'discount', 'kind', 'products', 'code', 'affiliateUrl', 'expires'] as const) {
        const field = form.elements.namedItem(name);
        if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
          field.value = copy && (name === 'code' || name === 'affiliateUrl') ? '' : String(row[name]);
        }
      }
    }
    dialog.scrollTop = 0;
    dialog.showModal();
  }

  protected save(event: SubmitEvent, form: HTMLFormElement, dialog: HTMLDialogElement): void {
    event.preventDefault();
    const fields = new FormData(form);
    const read = (name: string) => String(fields.get(name) ?? '').trim();
    const editing = this.editing();
    const code = read('code');
    const products = read('products');
    const affiliateUrl = read('affiliateUrl');
    const discount = Number(read('discount'));
    const kind = read('kind') === 'fixed' ? 'fixed' : 'percent';
    if (!code || !products || discount <= 0 || (kind === 'percent' && discount > 100)) {
      this.error.set('Enter a code, products, and a valid discount. Percentage discounts can be at most 100%.');
      return;
    }
    if (affiliateUrl && !/^https?:\/\//i.test(affiliateUrl)) {
      this.error.set('Enter an affiliate URL beginning with https:// or http://.');
      return;
    }
    if (this.coupons().some(row => row.id !== editing?.id && row.code.toLowerCase() === code.toLowerCase())) {
      this.error.set('This coupon code already exists.');
      return;
    }

    const coupon: Omit<Coupon, 'id'> = {
      enabled: editing?.enabled ?? true,
      showCountdown: fields.has('showCountdown'),
      code, products, discount, kind, affiliateUrl, emails: read('emails'),
      expires: read('expires').length === 16 ? read('expires') + ':00' : read('expires'),
    };
    const request = editing ? this.api.updateCoupon({ ...coupon, id: editing.id }) : this.api.addCoupon(coupon);
    request.subscribe({
      next: saved => {
        this.coupons.update(rows => editing ? rows.map(row => row.id === saved.id ? saved : row) : [...rows, saved]);
        dialog.close();
      },
      error: error => this.error.set(apiError(error, 'Could not save this coupon.')),
    });
  }
}
