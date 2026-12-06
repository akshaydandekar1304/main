import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InstitutionAuth } from './institution-auth';

@Component({
  imports: [FormsModule],
  selector: 'app-institution-login',
  templateUrl: './institution-login.html',
  styleUrl: './institution-login.css',
})
export class InstitutionLogin {
  private readonly auth = inject(InstitutionAuth);
  private readonly router = inject(Router);

  protected readonly error = signal('');
  protected readonly showPassword = signal(false);
  protected loginId = '';
  protected password = '';

  protected signIn(): void {
    if (!this.auth.signIn(this.loginId, this.password)) {
      this.error.set('Check your login ID and password.');
      return;
    }

    this.password = '';
    void this.router.navigateByUrl('/', { replaceUrl: true });
  }
}
