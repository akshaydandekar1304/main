import { Component, HostListener, inject, input, output } from '@angular/core';

import { RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly auth = inject(Auth);
  readonly explorerOpen = input(false);
  readonly explorerToggle = output<void>();

  isAdminMenuOpen = false;

  toggleAdminMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isAdminMenuOpen = !this.isAdminMenuOpen;
  }

  closeAdminMenu(): void {
    this.isAdminMenuOpen = false;
  }

  @HostListener('document:click')
  closeMenuOnOutsideClick(): void {
    this.closeAdminMenu();
  }

  @HostListener('document:keydown.escape')
  closeMenuOnEscape(): void {
    this.closeAdminMenu();
  }
}
