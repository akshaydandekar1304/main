import { Component, HostListener } from '@angular/core';
import { Dashboard } from './components/pages/dashboard/dashboard';
import { ExplorerPanel } from './components/partials/explorer-panel/explorer-panel';

@Component({
  imports: [ExplorerPanel, Dashboard],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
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
