import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditSales } from './edit-sales';

describe('EditSales', () => {
  let component: EditSales;
  let fixture: ComponentFixture<EditSales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditSales],
    }).compileComponents();

    fixture = TestBed.createComponent(EditSales);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
