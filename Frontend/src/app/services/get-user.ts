import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiUser } from '../models/user';

@Injectable({ providedIn: 'root' })
export class GetUser {
  private readonly http = inject(HttpClient);

  me(token: string) {
    return this.http.get<ApiUser>('/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
