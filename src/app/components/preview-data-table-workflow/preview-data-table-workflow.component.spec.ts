import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewDataTableWorkflowComponent } from './preview-data-table-workflow.component';

describe('PreviewDataTableWorkflowComponent', () => {
  let component: PreviewDataTableWorkflowComponent;
  let fixture: ComponentFixture<PreviewDataTableWorkflowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewDataTableWorkflowComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PreviewDataTableWorkflowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
