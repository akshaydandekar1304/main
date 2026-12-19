import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../services/auth';
import { apiError } from '../services/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-forgot-password',
  styleUrl: './auth.css',
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected readonly resetUrl = signal<string | null>(null);

  protected submit(event: SubmitEvent, form: HTMLFormElement): void {
    event.preventDefault();
    if (this.pending()) return;
    const email = String(new FormData(form).get('email')).trim().toLowerCase();
    this.pending.set(true);
    this.error.set('');
    this.message.set('');
    this.resetUrl.set(null);
    this.auth.forgotPassword(email).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending.set(false)),
    ).subscribe({
      next: response => {
        this.message.set(response.message);
        this.resetUrl.set(response.reset_url ?? null);
      },
      error: error => this.error.set(apiError(error, 'Could not request a password reset.')),
    });
  }
}
