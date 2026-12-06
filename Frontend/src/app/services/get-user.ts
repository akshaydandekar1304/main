import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiUser } from '../models/user';
import { CURRENT_USER_URL } from '../shared/constants/urls';

@Injectable({ providedIn: 'root' })
export class GetUser {
  private readonly http = inject(HttpClient);

  me(token: string) {
    return this.http.get<ApiUser>(CURRENT_USER_URL, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
