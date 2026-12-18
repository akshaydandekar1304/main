import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ExplorerPanel } from './explorer-panel';

describe('ExplorerPanel', () => {
  let component: ExplorerPanel;
  let fixture: ComponentFixture<ExplorerPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExplorerPanel],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ExplorerPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
