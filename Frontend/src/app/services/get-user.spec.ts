import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Auth } from './auth';
import { CoursesApi } from './courses';

describe('API authentication', () => {
  it('loads the signed-in profile and uses the token for educator requests', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    const auth = TestBed.inject(Auth);
    const courses = TestBed.inject(CoursesApi);

    auth.login({ email: 'educator@example.com', password: 'test-password' }).subscribe();
    const login = http.expectOne({ method: 'POST', url: '/api/v1/auth/login' });
    expect(login.request.body.email).toBe('educator@example.com');
    login.flush({ access_token: 'test-token', token_type: 'bearer' });

    const profile = http.expectOne('/api/v1/auth/me');
    expect(profile.request.headers.get('Authorization')).toBe('Bearer test-token');
    profile.flush({ id: 1, name: 'Test educator', email: 'educator@example.com', role: 'educator' });
    expect(auth.user()?.role).toBe('educator');

    courses.mine().subscribe();
    const mine = http.expectOne('/api/v1/courses/mine/created');
    expect(mine.request.headers.get('Authorization')).toBe('Bearer test-token');
    mine.flush([]);

    auth.logout();
    expect(auth.user()).toBeNull();
    expect(auth.authorization()).toEqual({});
    http.verify();
  });
});
