import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { switchMap, tap } from 'rxjs';
import type { ApiUser, ForgotPasswordResponse, LoginRequest, RegisterRequest, TokenResponse } from '../models/user';
import { FORGOT_PASSWORD_URL, RESET_PASSWORD_URL, USER_LOGIN_URL, USER_REGISTER_URL } from '../shared/constants/urls';
import { GetUser } from './get-user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly users = inject(GetUser);
  private readonly session = signal<{ token: string; user: ApiUser } | null>(this.readSession());
  readonly user = () => this.session()?.user ?? null;
  readonly token = () => this.session()?.token ?? null;

  login(credentials: LoginRequest) {
    return this.http.post<TokenResponse>(USER_LOGIN_URL, credentials).pipe(
      switchMap(({ access_token }) => this.users.me(access_token).pipe(
        tap(user => {
          const session = { token: access_token, user };
          this.session.set(session);
          try { sessionStorage.setItem('educonnect-session', JSON.stringify(session)); } catch { /* storage may be unavailable */ }
        }),
      )),
    );
  }

  register(request: RegisterRequest) {
    return this.http.post<ApiUser>(USER_REGISTER_URL, request);
  }

  forgotPassword(email: string) {
    return this.http.post<ForgotPasswordResponse>(FORGOT_PASSWORD_URL, { email });
  }

  resetPassword(token: string, new_password: string) {
    return this.http.post<{ message: string }>(RESET_PASSWORD_URL, { token, new_password });
  }

  authorization(): Record<string, string> {
    const session = this.session();
    return session ? { Authorization: `Bearer ${session.token}` } : {};
  }

  logout(): void {
    this.session.set(null);
    try { sessionStorage.removeItem('educonnect-session'); } catch { /* storage may be unavailable */ }
  }

  private readSession(): { token: string; user: ApiUser } | null {
    try {
      const value = sessionStorage.getItem('educonnect-session');
      if (!value) return null;
      const session = JSON.parse(value) as { token?: string; user?: ApiUser };
      return session.token && session.user ? { token: session.token, user: session.user } : null;
    } catch {
      return null;
    }
  }
}
