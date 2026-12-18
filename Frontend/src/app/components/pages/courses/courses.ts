import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { finalize, type Observable } from 'rxjs';
import type { ApiCourse } from '../../../models/course';
import { apiError } from '../../../services/api-error';
import { Auth } from '../../../services/auth';
import { CoursesApi } from '../../../services/courses';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-courses',
  styleUrl: '../api-page.css',
  templateUrl: './courses.html',
})
export class Courses {
  private readonly api = inject(CoursesApi);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly auth = inject(Auth);
  protected readonly courses = signal<ApiCourse[]>([]);
  protected readonly selected = signal<ApiCourse | null>(null);
  protected readonly mine = signal(false);
  protected readonly creating = signal(false);
  protected readonly paid = signal(false);
  protected readonly pending = signal(false);
  protected readonly error = signal('');

  constructor() {
    this.load();
  }

  protected load(mine = false): void {
    this.mine.set(mine);
    this.selected.set(null);
    this.courses.set([]);
    this.run(mine ? this.api.mine() : this.api.list(), rows => this.courses.set(rows));
  }

  protected view(id: number): void {
    this.selected.set(null);
    this.run(this.api.read(id), course => this.selected.set(course));
  }

  protected create(event: SubmitEvent, form: HTMLFormElement): void {
    event.preventDefault();
    if (this.pending()) return;
    const fields = new FormData(form);
    this.run(this.api.create({
      title: String(fields.get('title')).trim(),
      description: String(fields.get('description')).trim() || null,
      course_type: this.paid() ? 'paid' : 'free',
      price: this.paid() ? Number(fields.get('price')) : 0,
    }), course => {
      this.courses.update(rows => [course, ...rows]);
      this.creating.set(false);
      this.paid.set(false);
    });
  }

  private run<T>(request: Observable<T>, next: (value: T) => void): void {
    this.error.set('');
    this.pending.set(true);
    request.pipe(takeUntilDestroyed(this.destroyRef), finalize(() => this.pending.set(false))).subscribe({
      next, error: error => this.error.set(apiError(error, 'Could not complete the course request.')),
    });
  }
}
