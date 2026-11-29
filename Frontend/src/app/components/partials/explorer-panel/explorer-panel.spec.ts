import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExplorerPanel } from './explorer-panel';

describe('ExplorerPanel', () => {
  let component: ExplorerPanel;
  let fixture: ComponentFixture<ExplorerPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExplorerPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(ExplorerPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
