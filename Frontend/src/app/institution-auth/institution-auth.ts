import { inject, Injectable, signal } from '@angular/core';
import { catchError, map, of } from 'rxjs';
import { Auth } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class InstitutionAuth {
  private readonly auth = inject(Auth);
  private readonly session = signal<{ id: string; name: string } | null>(this.restorePortalSession());
  readonly institution = this.session.asReadonly();

  signIn(email: string, password: string) {
    return this.auth.login({ email: email.trim().toLowerCase(), password }).pipe(
      map(user => {
        if (user.role === 'student') return 'student' as const;
        if (user.role !== 'admin' && user.role !== 'organization') {
          return 'account' as const;
        }
        this.session.set({ id: String(user.id), name: user.organization_name || user.name });
        return 'portal' as const;
      }),
      catchError(() => of(false)),
    );
  }

  signOut(): void {
    this.session.set(null);
    this.auth.logout();
  }

  private restorePortalSession(): { id: string; name: string } | null {
    const user = this.auth.user();
    return user && (user.role === 'admin' || user.role === 'organization')
      ? { id: String(user.id), name: user.organization_name || user.name }
      : null;
  }
}
