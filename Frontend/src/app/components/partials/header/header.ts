import { Component, HostListener, inject, input, output } from '@angular/core';

import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';
import { InstitutionAuth } from '../../../institution-auth/institution-auth';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly auth = inject(Auth);
  protected readonly institutionAuth = inject(InstitutionAuth);
  private readonly router = inject(Router);
  readonly explorerOpen = input(false);
  readonly explorerToggle = output<void>();
  readonly institutionSignedOut = output<void>();

  protected signOutOfInstitution(): void {
    this.auth.logout();
    this.institutionAuth.signOut();
    this.closeAdminMenu();
    this.institutionSignedOut.emit();
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }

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
