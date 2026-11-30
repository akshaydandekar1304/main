import { HttpErrorResponse } from '@angular/common/http';

export function apiError(error: unknown, fallback: string): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  const detail = error.error?.detail;
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map(issue => issue.msg).join('. ') || fallback;
  return error.status === 0 ? 'Unable to reach the API. Check that the backend is running.' : fallback;
}
