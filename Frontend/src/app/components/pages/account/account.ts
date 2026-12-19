import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../services/auth';
import { InstitutionAuth } from '../../../institution-auth/institution-auth';

@Component({
  imports: [RouterLink],
  selector: 'app-account',
  styleUrl: '../api-page.css',
  templateUrl: './account.html',
})
export class Account {
  protected readonly auth = inject(Auth);
  private readonly institutionAuth = inject(InstitutionAuth);
  private readonly router = inject(Router);

  protected signOut(): void {
    this.institutionAuth.signOut();
    void this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
