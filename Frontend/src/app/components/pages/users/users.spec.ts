import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Users } from './users';

describe('Users', () => {
  let component: Users;
  let fixture: ComponentFixture<Users>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Users],
    }).compileComponents();

    fixture = TestBed.createComponent(Users);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the date range and state together and clear them on reset', () => {
    const page = fixture.nativeElement as HTMLElement;
    const panel = page.querySelector<HTMLElement>('#users-filters')!;
    const form = panel.querySelector('form')!;
    const from = form.querySelector<HTMLInputElement>('[name="from"]')!;
    const to = form.querySelector<HTMLInputElement>('[name="to"]')!;
    const state = form.querySelector<HTMLSelectElement>('[name="state"]')!;
    panel.hidePopover = () => {};

    from.value = '2026-11-28';
    to.value = '2026-11-28';
    state.value = 'Chhattisgarh';
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(component.visibleUsers().map(user => user.id)).toEqual([13045]);
    form.querySelector<HTMLButtonElement>('.filter-reset')!.click();
    expect(component.visibleUsers()).toHaveLength(5);
    expect(state.value).toBe('');
  });
});
