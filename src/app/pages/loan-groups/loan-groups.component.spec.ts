import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Subject } from 'rxjs';
import { LoanGroupsComponent } from './loan-groups.component';
import { LOAN_GROUPS_DATA, LoanGroup } from './loan-groups.data';

describe('isolated Loan Groups page', () => {
  let rows: Subject<readonly LoanGroup[]>;
  beforeEach(async () => {
    rows = new Subject();
    await TestBed.configureTestingModule({
      imports: [LoanGroupsComponent, HttpClientTestingModule],
      providers: [{ provide: LOAN_GROUPS_DATA, useValue: { read: () => rows } }],
    }).compileComponents();
  });
  afterEach(() => { TestBed.inject(HttpTestingController).expectNone(() => true); rows.complete(); });

  it('announces loading in RTL with a visible synthetic-preview notice', () => {
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges();
    expect(f.nativeElement.querySelector('section').getAttribute('dir')).toBe('rtl');
    expect(f.nativeElement.querySelector('[role=status]')).toBeTruthy();
    expect(f.nativeElement.textContent).toContain('مصنوعی');
    expect(f.nativeElement.querySelector('table')).toBeNull();
  });
  it('shows only code, title and both approved statuses without actions', () => {
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges();
    rows.next([{ code: 'TEST-1', title: '<script>گروه آزمایشی</script>', isActive: true },
      { code: 'TEST-2', title: 'گروه غیرفعال آزمایشی', isActive: false }]); f.detectChanges();
    expect(f.nativeElement.querySelectorAll('th').length).toBe(3);
    expect(f.nativeElement.querySelectorAll('tbody tr').length).toBe(2);
    expect(f.nativeElement.textContent).toContain('TEST-1');
    expect(f.nativeElement.textContent).toContain('غیرفعال');
    expect(f.nativeElement.querySelector('script, form, button, input, a')).toBeNull();
    expect(f.nativeElement.querySelector('[role=status]')).toBeNull();
  });
  it('renders the existing Persian empty state', () => {
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges(); rows.next([]); f.detectChanges();
    expect(f.nativeElement.textContent).toContain('اطلاعاتی برای نمایش وجود ندارد');
    expect(f.nativeElement.querySelector('table, [role=alert], [role=status]')).toBeNull();
  });
  it('clears displayed data on failure and never exposes raw errors', () => {
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges();
    rows.next([{ code: 'TEST-1', title: 'داده قبلی', isActive: true }]); f.detectChanges();
    rows.error(new Error('PRIVATE_SYNTHETIC_ERROR')); f.detectChanges();
    expect(f.nativeElement.querySelector('[role=alert]').textContent).toContain('در دسترس نیست');
    expect(f.nativeElement.textContent).not.toContain('PRIVATE_SYNTHETIC_ERROR');
    expect(f.nativeElement.textContent).not.toContain('داده قبلی');
    expect(f.nativeElement.querySelector('table, [role=status]')).toBeNull();
  });
  it('releases the read subscription when the page is destroyed', () => {
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges();
    expect(rows.observed).toBeTrue(); f.destroy(); expect(rows.observed).toBeFalse();
  });
});
