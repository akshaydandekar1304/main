import { Component, ElementRef, input, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-action-menu',
  styleUrl: './action-menu.css',
  templateUrl: './action-menu.html',
  host: { '[class.is-open]': 'opened()' },
})
export class ActionMenu {
  readonly menuId = input('');
  readonly label = input('Row actions');
  protected readonly opened = signal(false);
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  close(): void {
    this.menu().nativeElement.hidePopover();
  }
}
