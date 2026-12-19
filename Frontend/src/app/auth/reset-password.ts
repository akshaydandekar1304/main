import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../services/auth';
import { apiError } from '../services/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-reset-password',
  styleUrl: './auth.css',
  templateUrl: './reset-password.html',
})
export class ResetPassword {
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');

  protected submit(event: SubmitEvent, form: HTMLFormElement): void {
    event.preventDefault();
    if (!this.token || this.pending()) return;
    const password = String(new FormData(form).get('password'));
    const confirmation = String(new FormData(form).get('confirmPassword'));
    if (password !== confirmation) {
      this.error.set('Passwords do not match.');
      return;
    }
    this.pending.set(true);
    this.error.set('');
    this.auth.resetPassword(this.token, password).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending.set(false)),
    ).subscribe({
      next: response => { this.message.set(response.message); form.reset(); },
      error: error => this.error.set(apiError(error, 'This reset link is invalid or expired.')),
    });
  }
}
