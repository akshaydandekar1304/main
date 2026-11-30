import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import type { Transaction } from '../../../shared/interfaces/Transaction';

@Component({
  imports: [CurrencyPipe, DatePipe],
  selector: 'app-transaction-details',
  styleUrl: './transaction-details.css',
  templateUrl: './transaction-details.html',
})
export class TransactionDetails {
  readonly transaction = input<Transaction | null>(null);
}