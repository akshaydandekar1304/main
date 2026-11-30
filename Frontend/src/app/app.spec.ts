import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideRouter(routes)],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the header above the dashboard', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-header header')).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent).toContain('Analytics');
  });

  it('should open Users from the Reports group', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.sidebar-toggle')?.click();
    fixture.detectChanges();
    const usersLink = page.querySelector<HTMLAnchorElement>('a[href="/reports/users"]');
    expect(usersLink).toBeTruthy();
    usersLink?.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/reports/users');
    expect(page.querySelector('app-users h1')?.textContent).toBe('Users');
  });

  it('opens Coupons from Marketing and filters the table by coupon code', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('.sidebar-toggle')!.click();
    fixture.detectChanges();
    Array.from(page.querySelectorAll<HTMLButtonElement>('.nav-item'))
      .find(button => button.textContent?.trim() === 'Marketing')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLAnchorElement>('a[href="/marketing/coupons"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(page.querySelectorAll('app-coupons tbody tr')).toHaveLength(5);
    const search = page.querySelector<HTMLInputElement>('app-coupons input[type="search"]')!;
    search.value = 'HORNBILL2027GS';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.querySelectorAll('app-coupons tbody tr')).toHaveLength(1);
    expect(page.querySelector('app-coupons tbody')?.textContent).toContain('HORNBILL2027GS');
  });
});
