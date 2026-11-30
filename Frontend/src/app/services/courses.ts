import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiCourse, CourseCreate } from '../models/course';
import { Auth } from './auth';

@Injectable({ providedIn: 'root' })
export class CoursesApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);
  private readonly url = '/api/v1/courses';

  list() {
    return this.http.get<ApiCourse[]>(this.url);
  }

  read(id: number) {
    return this.http.get<ApiCourse>(`${this.url}/${id}`);
  }

  mine() {
    return this.http.get<ApiCourse[]>(`${this.url}/mine/created`, { headers: this.auth.authorization() });
  }

  create(course: CourseCreate) {
    return this.http.post<ApiCourse>(this.url, course, { headers: this.auth.authorization() });
  }
}
