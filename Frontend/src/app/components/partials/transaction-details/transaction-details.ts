import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, signal, viewChild } from '@angular/core';
import type { Transaction } from '../../../shared/interfaces/Transaction';

@Component({
  imports: [CurrencyPipe, DatePipe, DecimalPipe],
  selector: 'app-transaction-details',
  styleUrl: './transaction-details.css',
  templateUrl: './transaction-details.html',
})
export class TransactionDetails {
  protected readonly transaction = signal<Transaction | null>(null);
  private readonly drawer = viewChild.required<ElementRef<HTMLDialogElement>>('drawer');

  open(transaction: Transaction): void {
    this.transaction.set(transaction);
    const drawer = this.drawer().nativeElement;
    drawer.scrollTop = 0;
    drawer.showModal();
  }

  protected clearSelection(): void {
    if (!this.drawer().nativeElement.open) this.transaction.set(null);
  }
}
