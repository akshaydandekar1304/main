import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiEnrollment } from '../models/enrollment';
import { MY_ENROLLMENTS_URL } from '../shared/constants/urls';
import { Auth } from './auth';

@Injectable({ providedIn: 'root' })
export class EnrollmentsApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);

  mine() {
    return this.http.get<ApiEnrollment[]>(MY_ENROLLMENTS_URL, {
      headers: this.auth.authorization(),
    });
  }

  enrollInFreeCourse(course_id: number) {
    return this.http.post<ApiEnrollment>(MY_ENROLLMENTS_URL, { course_id }, {
      headers: this.auth.authorization(),
    });
  }
}
