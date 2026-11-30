import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { switchMap, tap } from 'rxjs';
import type { ApiUser, LoginRequest, RegisterRequest, TokenResponse } from '../models/user';
import { GetUser } from './get-user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly http = inject(HttpClient);
  private readonly users = inject(GetUser);
  private readonly session = signal<{ token: string; user: ApiUser } | null>(null);
  readonly user = () => this.session()?.user ?? null;

  login(credentials: LoginRequest) {
    return this.http.post<TokenResponse>('/api/v1/auth/login', credentials).pipe(
      switchMap(({ access_token }) => this.users.me(access_token).pipe(
        tap(user => this.session.set({ token: access_token, user })),
      )),
    );
  }

  register(request: RegisterRequest) {
    return this.http.post<ApiUser>('/api/v1/auth/register', request);
  }

  authorization(): Record<string, string> {
    const session = this.session();
    return session ? { Authorization: `Bearer ${session.token}` } : {};
  }

  logout(): void {
    this.session.set(null);
  }
}
