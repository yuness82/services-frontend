import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { TableModule } from 'primeng/table';
import { of } from 'rxjs';

import { DynamicTableComponent } from './dynamic-table.component';
import { Component } from '@angular/core';
import { DynamicTableModule } from './dynamic-table.module';

@Component({standalone:true,imports:[DynamicTableModule,TableModule],template:`
<aja-dynamic-table [tableData]="items" [total]="60" [rows]="20" [lazy]="true" [lazyLoadOnInit]="false" [restoreQueryParams]="false" selectionMode="single" [(selection)]="selected" (onLazyLoad)="events.push($event)">
<ng-template pTemplate="header"><tr><th pSortableColumn="title">عنوان<p-sortIcon field="title"></p-sortIcon></th></tr></ng-template>
<ng-template pTemplate="body" let-row let-index="rowIndex"><tr [pSelectableRow]="row"><td>{{index + 1}} {{row.title}}</td></tr></ng-template>
</aja-dynamic-table>`})
class ProjectedTableHost {
 items=[{id:'test-a',title:'نمونه اول'},{id:'test-b',title:'نمونه دوم'}];selected:any;events:any[]=[];
}

describe('Reference projected table compatibility',()=>{
 it('preserves PrimeNG selection/sort directives, row context and external initial loading',()=>{
  TestBed.configureTestingModule({imports:[ProjectedTableHost,RouterTestingModule,NoopAnimationsModule]});
  const f=TestBed.createComponent(ProjectedTableHost);f.detectChanges();
  expect(f.componentInstance.events.length).toBe(0);
  expect(f.nativeElement.querySelector('tbody').textContent).toContain('1 نمونه اول');
  f.nativeElement.querySelector('tbody tr').click();f.detectChanges();
  expect(f.componentInstance.selected.id).toBe('test-a');
  f.nativeElement.querySelector('.p-paginator-next').click();f.detectChanges();
  expect(f.componentInstance.events.at(-1).first).toBe(20);
  expect(f.componentInstance.events.at(-1).rows).toBe(20);
  f.destroy();
 });
});

describe('TableComponent', () => {
    let component: DynamicTableComponent;
    let fixture: ComponentFixture<DynamicTableComponent>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [DynamicTableComponent],
            imports: [CommonModule, RouterTestingModule, NoopAnimationsModule, TableModule],
            providers: [{ provide: ActivatedRoute, useValue: { queryParams: of({ page: 1, limit: 10 }) } }],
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
    it('calculates pages correctly at all supported sizes and ignores malformed events', () => {
        const emit = spyOn(component.pageChange, 'emit');
        for (const rows of [10, 20, 30, 50]) {
            component.onPageChange({ first: rows * 2, rows });
            expect(emit).toHaveBeenCalledWith({ page: 3, limit: rows });
            expect(component._page).toBe(rows * 2);
            expect(component.rows).toBe(rows);
        }
        emit.calls.reset();
        component.onPageChange({ first: 0, rows: 0 });
        component.onPageChange({ first: -1, rows: 20 });
        component.onPageChange();
        expect(emit).not.toHaveBeenCalled();
    });
    it('does not truncate a server page or emit a second request in external paging mode', () => {
        component.paginator = false;
        component.lazy = false;
        component.tableData = Array.from({ length: 20 }, (_, i) => ({ code: String(i) }));
        component.cols = [{ title: 'کد', field: 'code' }];
        const emit = spyOn(component.pageChange, 'emit');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(20);
        expect(emit).not.toHaveBeenCalled();
    });
    it('preserves PrimeNG table semantics inside page content at the browser viewport', () => {
        fixture.nativeElement.classList.add('page-content');
        component.cols = [{ title: 'عنوان', field: 'title' }];
        component.tableData = [{ title: 'نمونه صرفاً آزمایشی' }];
        component.lazy = false;
        component.paginator = false;
        fixture.detectChanges();
        const table = fixture.nativeElement.querySelector('.p-datatable-table');
        expect(getComputedStyle(table).display).toBe('table');
        expect(getComputedStyle(table.querySelector('td')).display).toBe('table-cell');
    });
});
