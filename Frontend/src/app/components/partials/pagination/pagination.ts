import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

@Component({
  imports: [DecimalPipe],
  selector: 'app-pagination',
  styleUrl: './pagination.css',
  templateUrl: './pagination.html',
})
export class Pagination {
  readonly page = input(1);
  readonly showPageJump = input(true);
  readonly pageSize = input(10);
  readonly totalItems = input(0);
  readonly unfilteredTotal = input(0);
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50, 100]);
  readonly label = input('Table pagination');

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly pageCount = computed(() => Math.ceil(this.totalItems() / this.pageSize()));
  protected readonly currentPage = computed(() => Math.max(1, Math.min(this.page(), this.pageCount())));
  protected readonly firstItem = computed(() =>
    this.totalItems() === 0 ? 0 : (this.currentPage() - 1) * this.pageSize() + 1,
  );
  protected readonly lastItem = computed(() =>
    Math.min(this.currentPage() * this.pageSize(), this.totalItems()),
  );
  protected readonly sizes = computed(() =>
    [...new Set([...this.pageSizeOptions(), this.pageSize()])].sort((first, second) => first - second),
  );

  protected readonly pageLinks = computed(() => {
    const last = this.pageCount();
    const current = this.currentPage();
    const firstVisible = Math.max(2, Math.min(current - 1, last - 4));
    const lastVisible = Math.min(last - 1, Math.max(current + 1, 5));
    const links: (number | 'start-gap' | 'end-gap')[] = [];

    if (last === 0) return links;

    links.push(1);
    if (firstVisible > 2) links.push('start-gap');
    for (let page = firstVisible; page <= lastVisible; page++) links.push(page);
    if (lastVisible < last - 1) links.push('end-gap');
    if (last > 1) links.push(last);
    return links;
  });

  protected goToPage(page: number): void {
    if (Number.isInteger(page) && page >= 1 && page <= this.pageCount() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }

  protected jumpToPage(event: SubmitEvent, field: HTMLInputElement): void {
    event.preventDefault();
    const requestedPage = field.valueAsNumber;
    field.value = String(this.currentPage());
    this.goToPage(requestedPage);
  }

  protected changePageSize(pageSize: number): void {
    if (this.sizes().includes(pageSize) && pageSize !== this.pageSize()) {
      this.pageSizeChange.emit(pageSize);
    }
  }
}
