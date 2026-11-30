import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Sales } from './sales';

describe('Sales', () => {
  let component: Sales;
  let fixture: ComponentFixture<Sales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sales],
    }).compileComponents();

    fixture = TestBed.createComponent(Sales);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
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
    expect(rows()).toHaveLength(3);
  });

  it('should show payment records in Transactions and restore the Sales table when switching back', () => {
    const page = fixture.nativeElement as HTMLElement;
    const tabs = page.querySelectorAll<HTMLButtonElement>('.sales-views button');

    tabs[1].click();
    fixture.detectChanges();
    const table = page.querySelector('app-transactions table')!;
    expect(table.querySelectorAll('th')).toHaveLength(9);
    expect(table.textContent).toContain('pay_demo_7391');
    expect(table.textContent).toContain('Captured');
    expect(table.textContent).not.toContain('MEGA TEST SERIES');
    expect(page.querySelector('app-pagination nav')?.getAttribute('aria-label')).toBe('Transactions pagination');

    table.querySelector<HTMLButtonElement>('th button')!.click();
    fixture.detectChanges();
    expect(table.querySelector('tbody td')?.textContent?.trim()).toBe('7386');

    tabs[0].click();
    fixture.detectChanges();
    expect(page.querySelector('table')?.textContent).toContain('MEGA TEST SERIES');
  });

  it('should open transaction details for the selected payment row', () => {
    const page = fixture.nativeElement as HTMLElement;
    page.querySelectorAll<HTMLButtonElement>('.sales-views button')[1].click();
    fixture.detectChanges();

    const drawer = page.querySelector<HTMLDialogElement>('app-transaction-details dialog')!;
    drawer.showModal = () => { drawer.open = true; };
    const menu = page.querySelectorAll<HTMLElement>('app-transactions app-action-menu')[1];
    menu.querySelector<HTMLElement>('[popover]')!.hidePopover = () => {};
    menu.querySelector<HTMLButtonElement>('.sale-action')!.click();
    fixture.detectChanges();

    expect(drawer.open).toBe(true);
    expect(drawer.textContent).toContain('Milan Verma');
    expect(drawer.textContent).toContain('trf_demo_7390');
    expect(drawer.textContent).toContain('Refund Date and Time');
  });

  it('should open the selected sale in a drawer and dismiss it from the backdrop', () => {
    const page = fixture.nativeElement as HTMLElement;
    const drawer = page.querySelector<HTMLDialogElement>('app-sales-details dialog')!;
    drawer.showModal = () => { drawer.open = true; };
    drawer.close = () => { drawer.open = false; };
    drawer.getBoundingClientRect = () => new DOMRect(700, 0, 500, 800);
    const menu = page.querySelector('app-action-menu')!;
    menu.querySelector<HTMLElement>('[popover]')!.hidePopover = () => {};
    menu.querySelector<HTMLButtonElement>('.sale-action')!.click();
    fixture.detectChanges();

    expect(drawer.open).toBe(true);
    expect(drawer.textContent).toContain('pay_demo_13039_test');
    drawer.dispatchEvent(new MouseEvent('click', { clientX: 750, clientY: 100 }));
    expect(drawer.open).toBe(true);
    drawer.dispatchEvent(new MouseEvent('click', { clientX: 650, clientY: 100 }));
    expect(drawer.open).toBe(false);
  });

  it('opens Edit Sale with the selected row and saves the edited remark', () => {
    const page = fixture.nativeElement as HTMLElement;
    const menu = page.querySelector('app-action-menu')!;
    menu.querySelector<HTMLElement>('[popover]')!.hidePopover = () => {};
    const drawer = page.querySelector<HTMLDialogElement>('app-edit-sales dialog')!;
    drawer.showModal = () => { drawer.open = true; };
    drawer.close = () => { drawer.open = false; };
    const edit = Array.from(menu.querySelectorAll('button')).find(button => button.textContent?.trim() === 'Edit Sale')!;
    edit.click();
    fixture.detectChanges();

    expect(drawer.querySelector<HTMLInputElement>('input[type="email"]')?.value).toBe('milan@example.com');
    expect(drawer.querySelector<HTMLSelectElement>('select[formControlName="product"]')?.value).toContain('MEGA TEST SERIES');
    const remark = drawer.querySelector('textarea')!;
    remark.value = 'Updated from Edit Sale';
    remark.dispatchEvent(new Event('input'));
    drawer.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    fixture.detectChanges();

    expect(drawer.open).toBe(false);
    expect(page.querySelector('tbody tr')?.textContent).toContain('Updated from Edit Sale');
  });
});
