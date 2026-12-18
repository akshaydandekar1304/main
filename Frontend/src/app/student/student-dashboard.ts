import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import type { ApiCourse } from '../models/course';
import type { ApiEnrollment } from '../models/enrollment';
import { CoursesApi } from '../services/courses';
import { EnrollmentsApi } from '../services/enrollments';
import { Auth } from '../services/auth';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './student-dashboard.html',
  styleUrl: './student-dashboard.css',
})
export class StudentDashboard {
  private readonly coursesApi = inject(CoursesApi);
  private readonly enrollmentsApi = inject(EnrollmentsApi);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly courses = signal<ApiCourse[]>([]);
  protected readonly enrollments = signal<ApiEnrollment[]>([]);
  protected readonly loading = signal(true);
  protected readonly busyCourseId = signal<number | null>(null);
  protected readonly notice = signal('');
  protected readonly selectedCategory = signal('All courses');
  protected readonly query = signal('');
  protected readonly categories = computed(() => ['All courses', ...new Set(this.courses().map(course => course.category))]);
  protected readonly enrolledIds = computed(() => new Set(this.enrollments().map(enrollment => enrollment.course_id)));
  protected readonly myCourses = computed(() => this.courses().filter(course => this.enrolledIds().has(course.id)));
  protected readonly visibleCourses = computed(() => {
    const category = this.selectedCategory();
    const query = this.query().trim().toLowerCase();
    return this.courses().filter(course =>
      (category === 'All courses' || course.category === category) &&
      (!query || `${course.title} ${course.category} ${course.instructor_name} ${course.description ?? ''}`.toLowerCase().includes(query)),
    );
  });
  protected readonly featuredCourses = computed(() => this.courses().filter(course => course.featured).slice(0, 3));
  protected readonly studentName = computed(() => this.auth.user()?.name?.split(' ')[0] || 'Learner');

  constructor() {
    this.refresh();
  }

  protected refresh(): void {
    this.loading.set(true);
    forkJoin({ courses: this.coursesApi.list(), enrollments: this.enrollmentsApi.mine() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ courses, enrollments }) => {
          this.courses.set(courses);
          this.enrollments.set(enrollments);
          this.loading.set(false);
        },
        error: () => {
          this.notice.set('We could not load your learning dashboard. Please refresh and try again.');
          this.loading.set(false);
        },
      });
  }

  protected enroll(course: ApiCourse): void {
    if (course.course_type !== 'free') {
      this.notice.set('Online checkout is coming soon. This course is available to preview.');
      return;
    }
    this.notice.set('');
    this.busyCourseId.set(course.id);
    this.enrollmentsApi.enrollInFreeCourse(course.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: enrollment => {
          this.enrollments.update(items => items.some(item => item.id === enrollment.id) ? items : [enrollment, ...items]);
          this.busyCourseId.set(null);
          this.notice.set(`You're enrolled in ${course.title}. It is now in My learning.`);
        },
        error: () => {
          this.busyCourseId.set(null);
          this.notice.set('We could not enroll you right now. Please try again.');
        },
      });
  }

  protected signOut(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }

  protected formatPrice(course: ApiCourse): string {
    return course.course_type === 'free' ? 'Free' : `₹${Number(course.price).toLocaleString('en-IN')}`;
  }
}
