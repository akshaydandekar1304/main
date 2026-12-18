import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { ApiCourse, CourseCreate } from '../models/course';
import { courseByIdUrl, COURSES_URL, MY_CREATED_COURSES_URL } from '../shared/constants/urls';
import { Auth } from './auth';

@Injectable({ providedIn: 'root' })
export class CoursesApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);

  list() {
    return this.http.get<ApiCourse[]>(COURSES_URL);
  }

  read(id: number) {
    return this.http.get<ApiCourse>(courseByIdUrl(id));
  }

  mine() {
    return this.http.get<ApiCourse[]>(MY_CREATED_COURSES_URL, { headers: this.auth.authorization() });
  }

  create(course: CourseCreate) {
    return this.http.post<ApiCourse>(COURSES_URL, course, { headers: this.auth.authorization() });
  }
}
