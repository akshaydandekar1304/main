import { Component, computed, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Sale } from '../../../shared/interfaces/Sale';
import type { UserRow } from '../../../shared/interfaces/UserRow';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-edit-sales',
  styleUrls: ['../detail-drawer.css', './edit-sales.css'],
  templateUrl: './edit-sales.html',
})
export class EditSales {
  readonly customers = input<readonly UserRow[]>([]);
  readonly sales = input<readonly Sale[]>([]);
  readonly saved = output<Sale>();

  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');
  private readonly selected = signal<Sale | null>(null);
  protected readonly productType = signal('');
  protected readonly customerError = signal('');
  protected readonly types = computed(() =>
    [...new Set(['Batches', 'Test Series', ...this.sales().map(sale => sale.type)])],
  );
  protected readonly products = computed(() =>
    [...new Set(this.sales().filter(sale => sale.type === this.productType()).map(sale => sale.product))],
  );
  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: Validators.required }),
    type: new FormControl('', { nonNullable: true, validators: Validators.required }),
    product: new FormControl('', { nonNullable: true, validators: Validators.required }),
    expiry: new FormControl('', { nonNullable: true, validators: Validators.required }),
    remark: new FormControl('', { nonNullable: true }),
  });

  open(sale: Sale): void {
    this.selected.set(sale);
    this.customerError.set('');
    this.productType.set(sale.type);
    this.form.reset({
      email: sale.customer.email, phone: sale.customer.phone, type: sale.type,
      product: sale.product, expiry: sale.expiry, remark: sale.remark ?? '',
    });
    const drawer = this.drawer().nativeElement;
    drawer.scrollTop = 0;
    drawer.showModal();
  }

  protected changeType(type: string): void {
    this.productType.set(type);
    this.form.controls.product.setValue('');
  }

  protected matchCustomer(field: 'email' | 'phone', value: string): void {
    this.customerError.set('');
    const matches = this.customers().filter(customer =>
      customer[field].trim().toLowerCase() === value.trim().toLowerCase(),
    );
    if (matches.length === 1) {
      const otherField = field === 'email' ? 'phone' : 'email';
      this.form.controls[otherField].setValue(matches[0][otherField]);
    }
  }

  protected submit(): void {
    const selected = this.selected();
    if (!selected || this.form.invalid) return;

    const { email, phone, type, product, expiry, remark } = this.form.getRawValue();
    const matches = (customer: UserRow) =>
      customer.email.trim().toLowerCase() === email.trim().toLowerCase() &&
      customer.phone.trim() === phone.trim();
    const customer = matches(selected.customer) ? selected.customer : this.customers().find(matches);
    if (!customer) {
      this.customerError.set('Choose an email and phone number that belong to the same user.');
      return;
    }

    this.saved.emit({ ...selected, customer, type, product, expiry, remark: remark.trim() });
    this.drawer().nativeElement.close();
  }

  protected closeOnBackdropClick(event: MouseEvent): void {
    const drawer = this.drawer().nativeElement;
    if (event.target !== drawer) return;

    const { left, right, top, bottom } = drawer.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
      drawer.close();
    }
  }
}
