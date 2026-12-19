import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { InstitutionAuth } from './institution-auth';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-institution-login',
  templateUrl: './institution-login.html',
  styleUrl: './institution-login.css',
})
export class InstitutionLogin {
  private readonly auth = inject(InstitutionAuth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly error = signal('');
  protected readonly showPassword = signal(false);
  protected readonly pending = signal(false);
  protected loginId = '';
  protected password = '';

  protected signIn(): void {
    if (this.pending()) return;
    this.error.set('');
    this.pending.set(true);
    this.auth.signIn(this.loginId, this.password)
      .pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.pending.set(false)))
      .subscribe(destination => {
        if (!destination) {
          this.error.set('Check your email and password.');
          return;
        }
        this.password = '';
        const path = destination === 'portal' ? '/' : destination === 'student' ? '/student' : '/account';
        void this.router.navigateByUrl(path, { replaceUrl: true });
      });
  }
}
