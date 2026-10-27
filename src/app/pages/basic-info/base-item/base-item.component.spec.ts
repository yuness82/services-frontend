import { CommonModule } from '@angular/common';
import { Component, Directive, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { PanelModule } from 'primeng/panel';
import { Table, TableModule } from 'primeng/table';
import { DynamicTableModule } from '../../../components/table/dynamic-table.module';
import { ToastModule } from 'primeng/toast';
import { BehaviorSubject, Subject } from 'rxjs';
import { BaseInfoItemService } from '../../../@services/base-info-item/base-info-item.service';
import { BaseInfoService } from '../basic-info.service';
import { BaseItemComponent } from './base-item.component';

// Explicit child boundaries: preserve the real parent template without loading
// unrelated filter services, IAM timers or automatic table pagination requests.
@Component({ selector: 'aja-dynamic-filter', template: '' })
class DynamicFilterStubComponent {
  @Input() formOptions: unknown;
  @Input() pageTitle: string;
  @Input() onChangeFilterValue: unknown;
  @Output() onFilterForm = new EventEmitter();
  @Output() onFormReset = new EventEmitter();
}
@Directive({ selector: '[hasPermission]' })
class DeniedPermissionStubDirective { @Input() hasPermission: string; }
@Directive({ selector: '[defaultValue]' })
class DefaultValueStubDirective {}

describe('BaseItemComponent', () => {
  let fixture: ComponentFixture<BaseItemComponent>;
  let component: BaseItemComponent;
  let queryParams: BehaviorSubject<Record<string, unknown>>;
  let response: Subject<any>;
  let items: jasmine.SpyObj<BaseInfoItemService>;
  let messages: MessageService;

  beforeEach(async () => {
    queryParams = new BehaviorSubject({});
    response = new Subject();
    items = jasmine.createSpyObj('BaseInfoItemService', ['getAllBaseItem']);
    items.getAllBaseItem.and.returnValue(response);
    await TestBed.configureTestingModule({
      declarations: [BaseItemComponent, DynamicFilterStubComponent,
        DeniedPermissionStubDirective, DefaultValueStubDirective],
      imports: [CommonModule, FormsModule, RouterTestingModule, NoopAnimationsModule,
        AutoCompleteModule, BadgeModule, ButtonModule, ConfirmDialogModule,
        PanelModule, TableModule, DynamicTableModule, ToastModule],
      providers: [ConfirmationService, MessageService,
        { provide: ActivatedRoute, useValue: { queryParams } },
        { provide: BaseInfoItemService, useValue: items },
        { provide: BaseInfoService, useValue: jasmine.createSpyObj('BaseInfoService', ['getAll']) }],
    }).compileComponents();
    messages = TestBed.inject(MessageService);
    spyOn(messages, 'add').and.callThrough();
    fixture = TestBed.createComponent(BaseItemComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => { fixture.destroy(); queryParams.complete(); response.complete(); });

  function startLoading() {
    queryParams.next({ baseInfoId: 42 });
    fixture.detectChanges();
    expect(items.getAllBaseItem).toHaveBeenCalledOnceWith({ baseInfoId: 42, page: 1, limit: 5, filter: {} });
    expect(component.isLoading).toBeTrue();
    expect(fixture.debugElement.query(By.directive(Table)).componentInstance.loading).toBeTrue();
  }

  it('creates the real template without fetching before a base-info selection', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
    expect(items.getAllBaseItem).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('اطلاعات پایه را انتخاب کنید');
    expect(fixture.debugElement.query(By.directive(Table))).toBeNull();
  });

  it('loads synthetic service data and clears the table loading state', () => {
    startLoading();
    const result = { data: [{ id: 7, name: 'مقدار آزمایشی', isActive: true }], total: 1 };
    response.next(result);
    response.complete();
    fixture.detectChanges();
    expect(component.values as any).toBe(result);
    expect(component.isLoading).toBeFalse();
    expect(fixture.debugElement.query(By.directive(Table)).componentInstance.loading).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('مقدار آزمایشی');
    expect(messages.add).not.toHaveBeenCalled();
  });

  it('clears loading and reports the existing Persian retrieval error', () => {
    startLoading();
    response.error(new Error('Synthetic retrieval failure'));
    fixture.detectChanges();
    expect(component.isLoading).toBeFalse();
    expect(fixture.debugElement.query(By.directive(Table)).componentInstance.loading).toBeFalse();
    expect(messages.add).toHaveBeenCalledOnceWith({ severity: 'error', summary: 'خطا',
      detail: 'دریافت اطلاعات با مشکل مواجه گردید', life: 1000 });
    expect(fixture.nativeElement.textContent).not.toContain('Synthetic retrieval failure');
  });

  it('renders the existing empty state for a successful empty result', () => {
    startLoading();
    response.next({ data: [], total: 0 });
    response.complete();
    fixture.detectChanges();
    expect(component.isLoading).toBeFalse();
    expect(fixture.nativeElement.textContent).toContain('اطلاعاتی یافت نشد');
    expect(messages.add).not.toHaveBeenCalled();
  });
});
