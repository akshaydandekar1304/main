import { DatePipe } from '@angular/common';
import { Component, ElementRef, signal, viewChild } from '@angular/core';
import type { Sale } from '../../../shared/interfaces/Sale';

@Component({
  imports: [DatePipe],
  selector: 'app-sales-details',
  styleUrls: ['../detail-drawer.css', './sales-details.css'],
  templateUrl: './sales-details.html',
})
export class SalesDetails {
  protected readonly sale = signal<Sale | null>(null);
  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');

  open(sale: Sale): void {
    this.sale.set(sale);
    const drawer = this.drawer().nativeElement;
    drawer.scrollTop = 0;
    drawer.showModal();
  }

  protected closeOnBackdropClick(event: MouseEvent): void {
    const drawer = this.drawer().nativeElement;
    if (event.target !== drawer) return;

    const { left, right, top, bottom } = drawer.getBoundingClientRect();
    if (event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom) {
      drawer.close();
    }
  }

  protected clearSelection(): void {
    if (!this.drawer().nativeElement.open) this.sale.set(null);
  }
}
