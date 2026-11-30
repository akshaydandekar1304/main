import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Auth } from '../../../services/auth';
import { apiError } from '../../../services/api-error';

@Component({
  selector: 'app-account',
  styleUrl: '../api-page.css',
  templateUrl: './account.html',
})
export class Account {
  protected readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly registering = signal(false);
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  protected switchMode(): void {
    this.registering.update(value => !value);
    this.error.set('');
    this.notice.set('');
  }

  protected submit(event: SubmitEvent, form: HTMLFormElement): void {
    event.preventDefault();
    if (this.pending()) return;
    const fields = new FormData(form);
    const email = String(fields.get('email')).trim().toLowerCase();
    const password = String(fields.get('password'));
    const registering = this.registering();
    const request = registering ? this.auth.register({
      email, password, name: String(fields.get('name')).trim(),
      role: fields.get('role') === 'educator' ? 'educator' : 'student',
    }) : this.auth.login({ email, password });

    this.error.set('');
    this.notice.set('');
    this.pending.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.pending.set(false))).subscribe({
      next: () => {
        form.reset();
        if (registering) {
          this.registering.set(false);
          this.notice.set('Account created. Sign in to continue.');
        }
      },
      error: error => this.error.set(apiError(error, 'Could not complete your request.')),
    });
  }
}
