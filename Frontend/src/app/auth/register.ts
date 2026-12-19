import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Auth } from '../services/auth';
import { apiError } from '../services/api-error';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-register',
  styleUrl: './auth.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly auth = inject(Auth);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly role = signal<'student' | 'organization'>('student');
  protected readonly pending = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');

  protected selectRole(role: 'student' | 'organization'): void {
    this.role.set(role);
    this.error.set('');
    this.notice.set('');
  }

  protected submit(event: SubmitEvent, form: HTMLFormElement): void {
    event.preventDefault();
    if (this.pending()) return;
    const fields = new FormData(form);
    const role = this.role();
    const payload = {
      name: String(fields.get('name')).trim(),
      email: String(fields.get('email')).trim().toLowerCase(),
      password: String(fields.get('password')),
      role,
      ...(role === 'organization' ? { organization_name: String(fields.get('organizationName')).trim() } : {}),
    };
    this.pending.set(true);
    this.error.set('');
    this.notice.set('');
    this.auth.register(payload).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.pending.set(false)),
    ).subscribe({
      next: () => {
        form.reset();
        this.notice.set('Account created. You can now sign in.');
      },
      error: error => this.error.set(apiError(error, 'Could not create your account.')),
    });
  }
}
