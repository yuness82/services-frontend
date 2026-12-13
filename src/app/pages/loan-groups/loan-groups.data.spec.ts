import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LOAN_GROUPS_DATA } from './loan-groups.data';
import { LoanGroupsComponent } from './loan-groups.component';
import { loanGroupsPreviewData } from './loan-groups-preview.routes';
import { developmentRoutes } from '../../foundation/navigation/development-routes';
import { developmentNavigation, EXISTING_PAGE_ROUTES } from '../../foundation/navigation/loan-navigation';

describe('Loan Groups data and production boundary', () => {
  it('defaults to unavailable without HTTP or synthetic fallback', () => {
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    let denied = false;
    TestBed.inject(LOAN_GROUPS_DATA).read().subscribe({ next: () => fail('Unexpected data'), error: () => denied = true });
    expect(denied).toBeTrue(); TestBed.inject(HttpTestingController).expectNone(() => true);
  });
  it('renders the unavailable state with the default production-safe source', () => {
    TestBed.configureTestingModule({ imports: [LoanGroupsComponent] });
    const f = TestBed.createComponent(LoanGroupsComponent); f.detectChanges();
    expect(f.nativeElement.querySelector('[role=alert]')).toBeTruthy();
    expect(f.nativeElement.querySelector('table')).toBeNull();
  });
  it('provides explicitly synthetic data only for a development preview', () => {
    loanGroupsPreviewData(false).read().subscribe(rows => {
      expect(rows.length).toBe(2); expect(rows.every(row => row.code.startsWith('DEMO-'))).toBeTrue();
      expect(rows.map(row => row.isActive)).toEqual([true, false]);
    });
  });
  it('refuses synthetic data even if the preview factory is invoked in production', () => {
    let denied = false;
    loanGroupsPreviewData(true).read().subscribe({ next: () => fail('Production fixture leak'), error: () => denied = true });
    expect(denied).toBeTrue();
  });
  it('preserves the isolated preview while navigation uses the approved real catalog page', async () => {
    TestBed.configureTestingModule({ imports: [RouterTestingModule.withRoutes(developmentRoutes(false))] });
    await TestBed.inject(Router).navigateByUrl('/development/loan-groups');
    expect(TestBed.inject(Router).url).toBe('/development/loan-groups');
    const item = developmentNavigation(false).flatMap(menu => menu.items).find(page => page.id === 'loan.page.loan-groups');
    expect(item.routerLink).toEqual(['/loan/configuration/loan-groups']);
    expect(item.label).not.toContain('مصنوعی');
    expect(EXISTING_PAGE_ROUTES['loan.page.loan-groups']).toBe('/loan/configuration/loan-groups');
  });
  it('provides no development route or fallback menu in production, including direct URL', async () => {
    expect(developmentRoutes(true)).toEqual([]); expect(developmentNavigation(true)).toEqual([]);
    TestBed.configureTestingModule({ imports: [RouterTestingModule.withRoutes(developmentRoutes(true))] });
    await expectAsync(TestBed.inject(Router).navigateByUrl('/development/loan-groups')).toBeRejected();
  });
});
