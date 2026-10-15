import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TableModule } from 'primeng/table';
import { of } from 'rxjs';

import { DynamicTableComponent } from './dynamic-table.component';

describe('TableComponent', () => {
  let component: DynamicTableComponent;
  let fixture: ComponentFixture<DynamicTableComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DynamicTableComponent],
      imports: [CommonModule, RouterTestingModule, NoopAnimationsModule, TableModule],
      providers: [
        { provide: ActivatedRoute, useValue: { queryParams: of({ page: 1, limit: 10 }) } }
      ]
    });
    fixture = TestBed.createComponent(DynamicTableComponent);
    component = fixture.componentInstance;
    component.tableData = [];
    component.cols = [];
    component.total = 0;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
