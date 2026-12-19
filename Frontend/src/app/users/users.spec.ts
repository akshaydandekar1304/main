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

  it('should search by ID and restore all rows when the query is cleared and submitted', () => {
    const page = fixture.nativeElement as HTMLElement;
    const form = page.querySelector<HTMLFormElement>('app-search form')!;
    const picker = form.querySelector<HTMLElement>('.field-picker')!;
    const query = form.querySelector<HTMLInputElement>('input')!;
    picker.hidePopover = () => {};
    Array.from(picker.querySelectorAll('button')).find(button => button.textContent?.trim() === 'ID')!.click();

    query.value = '13045';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(component.visibleUsers().map(user => user.id)).toEqual([13045]);

    query.value = '';
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(component.visibleUsers()).toHaveLength(5);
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

  it('should paginate rows and return to page one when page size changes', () => {
    component.setPageSize(2);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    const pagination = page.querySelector('app-pagination')!;
    const rows = () => Array.from(page.querySelectorAll('tbody tr'), row => row.textContent);
    const firstPage = rows();
    expect(firstPage).toHaveLength(2);

    pagination.querySelector<HTMLButtonElement>('button:last-child')!.click();
    fixture.detectChanges();
    expect(component.page()).toBe(2);
    expect(rows()[0]).not.toBe(firstPage[0]);

    const size = pagination.querySelector('select')!;
    size.value = '10';
    size.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(component.page()).toBe(1);
    expect(rows()).toHaveLength(5);
  });
});
